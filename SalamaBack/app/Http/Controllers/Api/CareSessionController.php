<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CareSession;
use App\Services\CareSessionService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Exception;

class CareSessionController extends Controller
{
    public function __construct(
        protected CareSessionService $sessionService
    ) {}

    /**
     * Liste paginée des sessions de soins.
     */
    public function index(Request $request): JsonResponse
    {
        $query = CareSession::with(['patient', 'openedBy', 'invoices.invoiceItems', 'invoices.payments', 'invoices.patient']);

        if ($request->filled('patient_id')) {
            $query->where('patient_id', $request->get('patient_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->get('status'));
        }

        if ($request->filled('date')) {
            $query->whereDate('opened_at', $request->get('date'));
        }

        if ($request->filled('date_from')) {
            $query->whereDate('opened_at', '>=', $request->get('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->whereDate('opened_at', '<=', $request->get('date_to'));
        }

        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->whereHas('patient', function ($q) use ($search) {
                $q->where('nom', 'like', "%{$search}%")
                  ->orWhere('prenom', 'like', "%{$search}%")
                  ->orWhereRaw("CONCAT(nom, ' ', prenom) LIKE ?", ["%{$search}%"])
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $sessions = $query->orderBy('opened_at', 'desc')->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $sessions,
        ]);
    }

    /**
     * Création explicite ou reprise de session.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
        ]);

        try {
            $session = $this->sessionService->getOrCreateActiveSession($validated['patient_id']);
            $session->load('patient');

            return response()->json([
                'success' => true,
                'data' => $session,
                'message' => 'Session de soins active récupérée/créée avec succès',
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Détails d'une session.
     */
    public function show($id): JsonResponse
    {
        $session = CareSession::with(['patient', 'openedBy', 'billingItems', 'invoices.invoiceItems', 'invoices.payments', 'invoices.patient'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $session,
        ]);
    }

    /**
     * Timeline complète de la session.
     */
    public function timeline($id): JsonResponse
    {
        $session = CareSession::findOrFail($id);
        $timeline = $this->sessionService->getTimeline($session);

        return response()->json([
            'success' => true,
            'data' => $timeline,
        ]);
    }

    /**
     * Session active pour un patient donné.
     */
    public function getActiveForPatient($patientId): JsonResponse
    {
        $session = CareSession::where('patient_id', $patientId)
            ->where('status', 'open')
            ->latest()
            ->first();

        return response()->json([
            'success' => true,
            'data' => $session,
        ]);
    }

    /**
     * Éléments facturables d'une session.
     */
    public function billableItems($id): JsonResponse
    {
        $session = CareSession::findOrFail($id);
        $items = $session->billingItems()->with('service')->get();

        return response()->json([
            'success' => true,
            'data' => $items,
        ]);
    }

    /**
     * Passer la session à 'ready_to_bill'.
     */
    public function readyToBill($id): JsonResponse
    {
        $session = CareSession::findOrFail($id);

        try {
            $updated = $this->sessionService->markReadyToBill($session);
            return response()->json([
                'success' => true,
                'data' => $updated,
                'message' => 'Session prête pour facturation',
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Clôturer la session.
     */
    public function close($id): JsonResponse
    {
        $session = CareSession::findOrFail($id);
        $updated = $this->sessionService->close($session);

        return response()->json([
            'success' => true,
            'data' => $updated,
            'message' => 'Session clôturée avec succès',
        ]);
    }

    /**
     * Annuler la session.
     */
    public function cancel(Request $request, $id): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $session = CareSession::findOrFail($id);
        $updated = $this->sessionService->cancel($session, $request->get('reason'));

        return response()->json([
            'success' => true,
            'data' => $updated,
            'message' => 'Session annulée',
        ]);
    }

    /**
     * Supprimer définitivement une session de soins.
     * Seules les sessions annulées ou sans facture peuvent être supprimées.
     */
    public function destroy($id): JsonResponse
    {
        $session = CareSession::with('invoices')->findOrFail($id);

        // Sécurité : interdire la suppression si une facture est déjà émise
        if ($session->invoices && $session->invoices->count() > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Impossible de supprimer une session ayant des factures associées.',
            ], 422);
        }

        $session->billingItems()->delete();
        $session->delete();

        return response()->json([
            'success' => true,
            'message' => 'Session supprimée avec succès.',
        ]);
    }
}
