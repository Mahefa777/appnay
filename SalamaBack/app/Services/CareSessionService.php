<?php

namespace App\Services;

use App\Models\CareSession;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Exception;

class CareSessionService
{
    public function __construct(
        protected FinancialAuditService $auditService
    ) {}

    /**
     * Récupère la session ouverte active pour un patient ou en crée une nouvelle atomiquement.
     * C'est le point d'entrée universel pour tous les actes médicaux.
     */
    public function getOrCreateActiveSession(int $patientId, ?int $personnelId = null, ?int $etablissementId = null): CareSession
    {
        $user = auth()->user();
        // Repli sur l'établissement de la requête (en-tête) avant la valeur 1 :
        // une session créée pour la mauvaise structure produit des montants
        // automatiques introuvables.
        $etabId = $etablissementId
            ?? ($user->etablissement_id ?? null)
            ?? request()->header('X-Etablissement-Id')
            ?? request()->header('X-Etablissement')
            ?? 1;
        $userId = $personnelId ?? ($user ? $user->id : null);

        return DB::transaction(function () use ($patientId, $etabId, $userId) {
            // Chercher une session ouverte existante
            $activeSession = CareSession::where('etablissement_id', $etabId)
                ->where('patient_id', $patientId)
                ->where('status', 'open')
                ->latest()
                ->lockForUpdate()
                ->first();

            if ($activeSession) {
                return $activeSession;
            }

            // Générer un numéro de session unique (format SES-YYYYMMDD-XXXX).
            // L'index unique de `session_number` est mondial alors que le modèle porte
            // un global scope établissement : compter et tester WITHOUT Global Scopes,
            // sinon deux établissements créeraient le même SES-YYYYMMDD-0001 et
            // l'insertion échouerait (erreur 1062) — ce qui bloquerait le soin.
            $datePrefix = date('Ymd');

            $session = null;
            for ($attempt = 0; $attempt < 5 && !$session; $attempt++) {
                $countToday = CareSession::withoutGlobalScopes()
                    ->whereDate('created_at', today())
                    ->count() + 1 + $attempt;
                $sessionNumber = sprintf('SES-%s-%04d', $datePrefix, $countToday);

                // S'assurer de l'unicité, tous établissements confondus
                while (CareSession::withoutGlobalScopes()->where('session_number', $sessionNumber)->exists()) {
                    $countToday++;
                    $sessionNumber = sprintf('SES-%s-%04d', $datePrefix, $countToday);
                }

                try {
                    $session = CareSession::create([
                        'session_number' => $sessionNumber,
                        'etablissement_id' => $etabId,
                        'patient_id' => $patientId,
                        'opened_by' => $userId,
                        'status' => 'open',
                        'opened_at' => now(),
                    ]);
                } catch (QueryException $e) {
                    // Numéro pris entre-temps par une requête concurrente : on réessaie
                    if (! $e->errorInfo || ($e->errorInfo[1] ?? null) != 1062 || $attempt === 4) {
                        throw $e;
                    }
                }
            }

            $this->auditService->log(
                'care_session.created',
                $session,
                null,
                ['session_number' => $session->session_number, 'status' => 'open'],
                'Ouverture automatique de session de soins'
            );

            return $session;
        });
    }

    /**
     * Marquer la session prête à facturer (ready_to_bill).
     */
    public function markReadyToBill(CareSession $session): CareSession
    {
        if ($session->status !== 'open') {
            throw new Exception('Seule une session ouverte peut passer en prêt à facturer.');
        }

        $oldStatus = $session->status;
        $session->update([
            'status' => 'ready_to_bill',
            'ready_to_bill_at' => now(),
        ]);

        $this->auditService->log(
            'care_session.ready_to_bill',
            $session,
            ['status' => $oldStatus],
            ['status' => 'ready_to_bill'],
            'Session marquée prête à facturer'
        );

        return $session;
    }

    /**
     * Clôturer définitivement la session de soins.
     */
    public function close(CareSession $session): CareSession
    {
        $oldStatus = $session->status;
        $session->update([
            'status' => 'closed',
            'closed_at' => now(),
        ]);

        $this->auditService->log(
            'care_session.closed',
            $session,
            ['status' => $oldStatus],
            ['status' => 'closed'],
            'Clôture de la session de soins'
        );

        return $session;
    }

    /**
     * Annuler une session de soins.
     */
    public function cancel(CareSession $session, string $reason): CareSession
    {
        $oldStatus = $session->status;
        $session->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
            'notes' => trim($session->notes . "\nAnnulation: " . $reason),
        ]);

        $this->auditService->log(
            'care_session.cancelled',
            $session,
            ['status' => $oldStatus],
            ['status' => 'cancelled', 'reason' => $reason],
            $reason
        );

        return $session;
    }

    /**
     * Récupérer la timeline chronologique des activités rattachées à la session.
     */
    public function getTimeline(CareSession $session): array
    {
        $session->load([
            'patient',
            'consultations',
            'analysesRegistre.examens',
            'traitementsPatients.traitements',
            'billingItems',
            'invoices.payments',
            'invoices.invoiceItems',
            'invoices.patient',
        ]);

        return [
            'session' => $session,
            'consultations' => $session->consultations,
            'analyses' => $session->analysesRegistre,
            'traitements' => $session->traitementsPatients,
            'billing_items' => $session->billingItems,
            'invoices' => $session->invoices,
        ];
    }
}
