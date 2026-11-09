<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rdv;
use App\Models\Patient;
use App\Models\Personnel;
use App\Models\WaitingQueue;
use App\Models\SuperadminSetting;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class RdvController extends Controller
{
    /**
     * Résout l'identifiant de l'établissement à partir de l'utilisateur connecté ou des headers
     */
    private function resolveEtablissementId(Request $request): ?int
    {
        $user = auth()->user() ?? $request->user();
        if ($user && !empty($user->etablissement_id)) {
            return (int) $user->etablissement_id;
        }

        $token = $request->header('X-Etablissement-Token') ?? $request->bearerToken();
        if ($token) {
            $etab = \App\Models\Etablissement::where('token_permanent', $token)->first();
            if ($etab) return (int) $etab->id;
        }

        $headerId = $request->header('X-Etablissement-Id');
        return $headerId ? (int) $headerId : null;
    }

    /**
     * Liste paginée des rendez-vous avec filtres avancés (max 10 par page par défaut pour la vue liste/tableau)
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Rdv::with(['patient', 'utilisateur']);
            $etabId = $this->resolveEtablissementId($request);

            if ($etabId) {
                $query->where('etablissement_id', $etabId);
            }

            // Recherche textuelle
            if ($request->filled('search')) {
                $search = trim($request->search);
                $query->where(function ($q) use ($search) {
                    $q->where('motif', 'LIKE', "%{$search}%")
                      ->orWhere('salle', 'LIKE', "%{$search}%")
                      ->orWhere('notes', 'LIKE', "%{$search}%")
                      ->orWhereHas('patient', function ($pq) use ($search) {
                          $pq->where('nom', 'LIKE', "%{$search}%")
                             ->orWhere('prenom', 'LIKE', "%{$search}%")
                             ->orWhere('phone', 'LIKE', "%{$search}%")
                             ->orWhere('numero_dossier', 'LIKE', "%{$search}%");
                      })
                      ->orWhereHas('utilisateur', function ($uq) use ($search) {
                          $uq->where('nom', 'LIKE', "%{$search}%")
                             ->orWhere('prenom', 'LIKE', "%{$search}%");
                      });
                });
            }

            // Filtre par statut
            if ($request->filled('statut') && $request->statut !== 'all') {
                $query->where('statut', $request->statut);
            }

            // Filtre par praticien
            if ($request->filled('medecin_id') && $request->medecin_id !== 'all') {
                $query->where('id_utilisateur', $request->medecin_id);
            }

            // Filtre par salle
            if ($request->filled('salle') && $request->salle !== 'all') {
                $query->where('salle', $request->salle);
            }

            // Filtre par date exacte ou période
            if ($request->filled('date')) {
                $query->whereDate('date_rdv', $request->date);
            } else {
                if ($request->filled('date_from')) {
                    $query->whereDate('date_rdv', '>=', $request->date_from);
                }
                if ($request->filled('date_to')) {
                    $query->whereDate('date_rdv', '<=', $request->date_to);
                }
            }

            // Filtre par patient
            if ($request->filled('patient_id')) {
                $query->where('id_patient', $request->patient_id);
            }

            // Tri
            $sortBy = in_array($request->get('sort_by'), ['date_rdv', 'heure_rdv', 'created_at', 'statut', 'priorite', 'prix']) 
                ? $request->get('sort_by') 
                : 'date_rdv';
            $sortOrder = $request->get('sort_order', 'asc') === 'desc' ? 'desc' : 'asc';
            $query->orderBy($sortBy, $sortOrder)->orderBy('heure_rdv', 'asc');

            // Maximum 10 rendez-vous par page par défaut pour le tableau/liste selon la consigne
            $perPage = min((int) $request->get('per_page', 10), 100);
            $data = $query->paginate($perPage);

            // Compteurs rapides pour l'établissement
            $countsQuery = Rdv::query();
            if ($etabId) $countsQuery->where('etablissement_id', $etabId);
            if ($request->filled('date')) {
                $countsQuery->whereDate('date_rdv', $request->date);
            } elseif ($request->filled('date_from') || $request->filled('date_to')) {
                if ($request->filled('date_from')) $countsQuery->whereDate('date_rdv', '>=', $request->date_from);
                if ($request->filled('date_to')) $countsQuery->whereDate('date_rdv', '<=', $request->date_to);
            }

            $counts = (clone $countsQuery)
                ->selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN statut = "planifié" THEN 1 ELSE 0 END) as planifie,
                    SUM(CASE WHEN statut = "confirmé" THEN 1 ELSE 0 END) as confirme,
                    SUM(CASE WHEN statut = "en_attente" THEN 1 ELSE 0 END) as en_attente,
                    SUM(CASE WHEN statut IN ("terminé", "effectué") THEN 1 ELSE 0 END) as termine,
                    SUM(CASE WHEN statut = "annulé" THEN 1 ELSE 0 END) as annule,
                    SUM(CASE WHEN statut = "absent" THEN 1 ELSE 0 END) as absent,
                    COALESCE(SUM(prix), 0) as total_prix,
                    COALESCE(SUM(CASE WHEN statut IN ("confirmé", "terminé", "effectué") THEN prix ELSE 0 END), 0) as ca_confirme
                ')->first();

            return response()->json([
                'success' => true,
                'data'    => $data,
                'counts'  => [
                    'total'       => (int) ($counts->total ?? 0),
                    'planifie'    => (int) ($counts->planifie ?? 0),
                    'confirme'    => (int) ($counts->confirme ?? 0),
                    'en_attente'  => (int) ($counts->en_attente ?? 0),
                    'termine'     => (int) ($counts->termine ?? 0),
                    'annule'      => (int) ($counts->annule ?? 0),
                    'absent'      => (int) ($counts->absent ?? 0),
                    'total_prix'  => (float) ($counts->total_prix ?? 0),
                    'ca_confirme' => (float) ($counts->ca_confirme ?? 0),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Endpoint pour le calendrier interactif (Jour, Semaine, Mois)
     */
    public function getAgenda(Request $request): JsonResponse
    {
        try {
            $etabId = $this->resolveEtablissementId($request);
            $query = Rdv::with(['patient', 'utilisateur']);

            if ($etabId) {
                $query->where('etablissement_id', $etabId);
            }

            $startDate = $request->get('start_date');
            $endDate = $request->get('end_date');

            if ($startDate && $endDate) {
                $query->whereBetween('date_rdv', [$startDate, $endDate]);
            } elseif ($request->filled('date')) {
                $query->whereDate('date_rdv', $request->date);
            } else {
                // Par défaut le mois courant
                $query->whereBetween('date_rdv', [
                    Carbon::now()->startOfMonth()->toDateString(),
                    Carbon::now()->endOfMonth()->toDateString()
                ]);
            }

            if ($request->filled('medecin_id') && $request->medecin_id !== 'all') {
                $query->where('id_utilisateur', $request->medecin_id);
            }

            if ($request->filled('salle') && $request->salle !== 'all') {
                $query->where('salle', $request->salle);
            }

            if ($request->filled('statut') && $request->statut !== 'all') {
                $query->where('statut', $request->statut);
            }

            $rdvs = $query->orderBy('date_rdv', 'asc')
                          ->orderBy('heure_rdv', 'asc')
                          ->get();

            return response()->json([
                'success' => true,
                'data'    => $rdvs
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur agenda: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Création rapide d'un rendez-vous
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'id_patient'      => 'required|exists:patients,id',
                'id_utilisateur'  => 'required|exists:personnel,id',
                'date_rdv'        => 'required|date',
                'heure_rdv'       => 'required|string',
                'duree_minutes'   => 'nullable|integer|min:5|max:360',
                'motif'           => 'required|string|max:1000',
                'salle'           => 'nullable|string|max:100',
                'prix'            => 'nullable|numeric|min:0',
                'statut_paiement' => 'nullable|string|in:impayé,payé,gratuit,inclus',
                'priorite'        => 'nullable|string|in:normale,urgente,faible',
                'statut'          => 'nullable|string|in:planifié,confirmé,en_attente,terminé,annulé,absent,effectué',
                'notes'           => 'nullable|string|max:2000',
            ]);

            $etabId = $this->resolveEtablissementId($request);
            $validated['etablissement_id'] = $etabId;
            $validated['statut'] = $validated['statut'] ?? 'planifié';
            $validated['duree_minutes'] = $validated['duree_minutes'] ?? 30;
            $validated['priorite'] = $validated['priorite'] ?? 'normale';
            $validated['statut_paiement'] = $validated['statut_paiement'] ?? 'impayé';

            // Formater l'heure si au format HH:mm
            if (strlen($validated['heure_rdv']) === 5) {
                $validated['heure_rdv'] = $validated['heure_rdv'] . ':00';
            }

            // Détection de conflit de créneau (même praticien au même moment)
            $conflict = Rdv::where('etablissement_id', $etabId)
                ->where('id_utilisateur', $validated['id_utilisateur'])
                ->whereDate('date_rdv', $validated['date_rdv'])
                ->where('heure_rdv', $validated['heure_rdv'])
                ->whereNotIn('statut', ['annulé', 'absent'])
                ->first();

            $user = auth()->user() ?? $request->user();
            $userName = $user ? ($user->prenom . ' ' . $user->nom) : 'Personnel';
            $userId = $user ? $user->id : null;

            // Historique initial
            $validated['historique'] = [
                [
                    'action'      => 'Création du rendez-vous',
                    'commentaire' => 'Prise de rendez-vous enregistrée',
                    'user_id'     => $userId,
                    'user_name'   => $userName,
                    'date'        => now()->toIso8601String(),
                ]
            ];

            // Si le RDV est créé directement "en salle d'attente", enregistrer dans la file d'attente
            if ($validated['statut'] === 'en_attente') {
                $queue = $this->syncWithWaitingQueue($validated['id_patient'], $etabId, $validated['priorite'], $validated['motif']);
                if ($queue) {
                    $validated['waiting_queue_id'] = $queue->id;
                }
            }

            $rdv = Rdv::create($validated);
            $rdv->load(['patient', 'utilisateur']);

            return response()->json([
                'success'  => true,
                'data'     => $rdv,
                'message'  => 'Rendez-vous créé avec succès',
                'conflict' => $conflict ? true : false,
                'conflict_warning' => $conflict ? "Attention : le praticien a déjà un autre rendez-vous planifié à cette heure." : null,
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Détails d'un rendez-vous
     */
    public function show($id): JsonResponse
    {
        try {
            $rdv = Rdv::with(['patient', 'utilisateur', 'waitingQueue'])->findOrFail($id);
            return response()->json(['success' => true, 'data' => $rdv]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Rendez-vous non trouvé'], 404);
        }
    }

    /**
     * Mise à jour d'un rendez-vous
     */
    public function update(Request $request, $id): JsonResponse
    {
        try {
            $rdv = Rdv::findOrFail($id);

            $validated = $request->validate([
                'id_patient'      => 'sometimes|exists:patients,id',
                'id_utilisateur'  => 'sometimes|exists:personnel,id',
                'date_rdv'        => 'sometimes|date',
                'heure_rdv'       => 'sometimes|string',
                'duree_minutes'   => 'nullable|integer|min:5|max:360',
                'motif'           => 'sometimes|string|max:1000',
                'salle'           => 'nullable|string|max:100',
                'prix'            => 'nullable|numeric|min:0',
                'statut_paiement' => 'nullable|string|in:impayé,payé,gratuit,inclus',
                'priorite'        => 'nullable|string|in:normale,urgente,faible',
                'statut'          => 'sometimes|string|in:planifié,confirmé,en_attente,terminé,annulé,absent,effectué',
                'notes'           => 'nullable|string|max:2000',
            ]);

            if (isset($validated['heure_rdv']) && strlen($validated['heure_rdv']) === 5) {
                $validated['heure_rdv'] = $validated['heure_rdv'] . ':00';
            }

            $user = auth()->user() ?? $request->user();
            $userName = $user ? ($user->prenom . ' ' . $user->nom) : 'Personnel';
            $userId = $user ? $user->id : null;

            // Détection de changement de statut
            if (isset($validated['statut']) && $validated['statut'] !== $rdv->statut) {
                $rdv->ajouterHistorique(
                    action: "Changement de statut : {$rdv->statut} → {$validated['statut']}",
                    commentaire: $request->input('commentaire'),
                    userId: $userId,
                    userName: $userName
                );

                // Si passage en salle d'attente
                if ($validated['statut'] === 'en_attente' && !$rdv->waiting_queue_id) {
                    $etabId = $this->resolveEtablissementId($request) ?? $rdv->etablissement_id;
                    $queue = $this->syncWithWaitingQueue($rdv->id_patient, $etabId, $rdv->priorite, $rdv->motif);
                    if ($queue) {
                        $validated['waiting_queue_id'] = $queue->id;
                    }
                }
            } else {
                $rdv->ajouterHistorique(
                    action: "Mise à jour des informations",
                    commentaire: "Modification des détails du RDV",
                    userId: $userId,
                    userName: $userName
                );
            }

            $rdv->update($validated);
            $rdv->load(['patient', 'utilisateur', 'waitingQueue']);

            return response()->json([
                'success' => true,
                'data'    => $rdv,
                'message' => 'Rendez-vous mis à jour avec succès'
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Changer rapidement de statut (Action 1-clic)
     */
    public function updateStatut(Request $request, $id): JsonResponse
    {
        try {
            $rdv = Rdv::findOrFail($id);

            $validated = $request->validate([
                'statut'      => 'required|string|in:planifié,confirmé,en_attente,terminé,annulé,absent,effectué',
                'commentaire' => 'nullable|string|max:500',
            ]);

            $nouveauStatut = $validated['statut'] === 'effectué' ? 'terminé' : $validated['statut'];
            $user = auth()->user() ?? $request->user();
            $userName = $user ? ($user->prenom . ' ' . $user->nom) : 'Personnel';
            $userId = $user ? $user->id : null;

            // Traitement spécifique salle d'attente
            if ($nouveauStatut === 'en_attente') {
                $etabId = $this->resolveEtablissementId($request) ?? $rdv->etablissement_id;
                $queue = $this->syncWithWaitingQueue($rdv->id_patient, $etabId, $rdv->priorite, $rdv->motif);
                if ($queue) {
                    $rdv->waiting_queue_id = $queue->id;
                }
            }

            // Traitement spécifique si terminé : mettre à jour la file d'attente associée
            if ($nouveauStatut === 'terminé' && $rdv->waiting_queue_id) {
                WaitingQueue::where('id', $rdv->waiting_queue_id)->update(['status' => 'termine']);
            }

            $rdv->changerStatut($nouveauStatut, $validated['commentaire'] ?? null, $userId, $userName);
            $rdv->load(['patient', 'utilisateur', 'waitingQueue']);

            return response()->json([
                'success' => true,
                'data'    => $rdv,
                'message' => "Statut mis à jour : " . (Rdv::STATUTS[$nouveauStatut] ?? $nouveauStatut)
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Raccourci : Confirmer
     */
    public function confirm(Request $request, $id): JsonResponse
    {
        $request->merge(['statut' => 'confirmé']);
        return $this->updateStatut($request, $id);
    }

    /**
     * Raccourci : En salle d'attente
     */
    public function sendToWaitingRoom(Request $request, $id): JsonResponse
    {
        $request->merge(['statut' => 'en_attente']);
        return $this->updateStatut($request, $id);
    }

    /**
     * Raccourci : Terminer
     */
    public function complete(Request $request, $id): JsonResponse
    {
        $request->merge(['statut' => 'terminé']);
        return $this->updateStatut($request, $id);
    }

    /**
     * Raccourci : Annuler
     */
    public function cancel(Request $request, $id): JsonResponse
    {
        $request->merge(['statut' => 'annulé']);
        return $this->updateStatut($request, $id);
    }

    /**
     * Raccourci : Marquer Absent
     */
    public function markAbsent(Request $request, $id): JsonResponse
    {
        $request->merge(['statut' => 'absent']);
        return $this->updateStatut($request, $id);
    }

    /**
     * Supprimer un rendez-vous (Soft delete)
     */
    public function destroy($id): JsonResponse
    {
        try {
            $rdv = Rdv::findOrFail($id);
            $user = auth()->user();
            $rdv->ajouterHistorique(
                action: 'Suppression du rendez-vous',
                commentaire: 'Supprimé par ' . ($user ? $user->nom_complet : 'utilisateur'),
                userId: $user?->id
            )->save();

            $rdv->delete();

            return response()->json([
                'success' => true,
                'message' => 'Rendez-vous supprimé avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Liste des salles utilisées dans l'établissement + suggestions standards
     */
    public function getSalles(Request $request): JsonResponse
    {
        try {
            $etabId = $this->resolveEtablissementId($request);
            $existing = Rdv::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereNotNull('salle')
                ->where('salle', '!=', '')
                ->distinct()
                ->pluck('salle')
                ->toArray();

            $standards = [
                'Cabinet Médical 1',
                'Cabinet Médical 2',
                'Cabinet Médical 3',
                'Salle de Consultation Générale',
                'Salle Pédiatrie',
                'Cabinet Dentaire',
                'Salle Échographie',
                'Box d\'Urgence',
                'Salle de Prélèvement',
            ];

            $salles = array_values(array_unique(array_merge($existing, $standards)));

            return response()->json([
                'success' => true,
                'data'    => $salles,
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Statistiques globales de l'agenda et de l'activité
     */
    public function stats(Request $request): JsonResponse
    {
        try {
            $etabId = $this->resolveEtablissementId($request);
            $period = $request->get('period', 'month'); // 'today', 'week', 'month', 'year'

            $query = Rdv::when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

            $now = Carbon::now();
            if ($period === 'today') {
                $query->whereDate('date_rdv', $now->toDateString());
            } elseif ($period === 'week') {
                $query->whereBetween('date_rdv', [$now->startOfWeek()->toDateString(), $now->endOfWeek()->toDateString()]);
            } elseif ($period === 'year') {
                $query->whereYear('date_rdv', $now->year);
            } else {
                // Mois courant par défaut
                $query->whereBetween('date_rdv', [$now->copy()->startOfMonth()->toDateString(), $now->copy()->endOfMonth()->toDateString()]);
            }

            $stats = (clone $query)->selectRaw('
                COUNT(*) as total,
                SUM(CASE WHEN statut = "planifié" THEN 1 ELSE 0 END) as planifies,
                SUM(CASE WHEN statut = "confirmé" THEN 1 ELSE 0 END) as confirmes,
                SUM(CASE WHEN statut = "en_attente" THEN 1 ELSE 0 END) as en_attente,
                SUM(CASE WHEN statut IN ("terminé", "effectué") THEN 1 ELSE 0 END) as termines,
                SUM(CASE WHEN statut = "annulé" THEN 1 ELSE 0 END) as annules,
                SUM(CASE WHEN statut = "absent" THEN 1 ELSE 0 END) as absents,
                COALESCE(SUM(prix), 0) as ca_total_prevu,
                COALESCE(SUM(CASE WHEN statut IN ("confirmé", "terminé", "effectué") THEN prix ELSE 0 END), 0) as ca_realise
            ')->first();

            // Taux de présence / réalisation
            $totalTraites = ($stats->termines ?? 0) + ($stats->absents ?? 0) + ($stats->annules ?? 0);
            $tauxPresence = $totalTraites > 0 ? round((($stats->termines ?? 0) / $totalTraites) * 100, 1) : 100;

            // Répartition par praticien
            $parPraticien = Rdv::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->with('utilisateur:id,nom,prenom')
                ->selectRaw('id_utilisateur, COUNT(*) as count, COALESCE(SUM(prix), 0) as total_prix')
                ->groupBy('id_utilisateur')
                ->orderBy('count', 'desc')
                ->limit(5)
                ->get()
                ->map(fn($item) => [
                    'medecin' => $item->utilisateur ? ($item->utilisateur->prenom . ' ' . $item->utilisateur->nom) : 'Non assigné',
                    'count'   => (int) $item->count,
                    'ca'      => (float) $item->total_prix,
                ]);

            return response()->json([
                'success' => true,
                'data'    => [
                    'total'          => (int) ($stats->total ?? 0),
                    'planifies'      => (int) ($stats->planifies ?? 0),
                    'confirmes'      => (int) ($stats->confirmes ?? 0),
                    'en_attente'     => (int) ($stats->en_attente ?? 0),
                    'termines'       => (int) ($stats->termines ?? 0),
                    'annules'        => (int) ($stats->annules ?? 0),
                    'absents'        => (int) ($stats->absents ?? 0),
                    'ca_total_prevu' => (float) ($stats->ca_total_prevu ?? 0),
                    'ca_realise'     => (float) ($stats->ca_realise ?? 0),
                    'taux_presence'  => $tauxPresence,
                    'par_praticien'  => $parPraticien,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Synchronise le RDV vers la file d'attente (WaitingQueue)
     */
    private function syncWithWaitingQueue(int $patientId, ?int $etabId, string $priority = 'normale', ?string $motif = null): ?WaitingQueue
    {
        try {
            $today = Carbon::today()->toDateString();
            
            // Vérifier si déjà dans la file d'attente aujourd'hui
            $existing = WaitingQueue::where('etablissement_id', $etabId)
                ->where('patient_id', $patientId)
                ->whereDate('date_queue', $today)
                ->whereIn('status', ['en_attente', 'en_consultation'])
                ->first();

            if ($existing) {
                return $existing;
            }

            // Générer un ticket : A001, A002...
            $lastTicket = WaitingQueue::where('etablissement_id', $etabId)
                ->whereDate('date_queue', $today)
                ->orderBy('id', 'desc')
                ->first();

            $nextNumber = 1;
            if ($lastTicket && preg_match('/(\d+)$/', $lastTicket->ticket_number, $m)) {
                $nextNumber = ((int) $m[1]) + 1;
            }
            $ticketNumber = 'RDV-' . str_pad($nextNumber, 3, '0', STR_PAD_LEFT);

            $patient = Patient::find($patientId);
            $visitorName = $patient ? ($patient->prenom . ' ' . $patient->nom) : 'Patient RDV';

            $queue = WaitingQueue::create([
                'etablissement_id' => $etabId ?? 1,
                'patient_id'       => $patientId,
                'visitor_name'     => $visitorName,
                'ticket_number'    => $ticketNumber,
                'priority'         => ($priority === 'urgente' ? 'urgence' : 'normal'),
                'status'           => 'en_attente',
                'notes'            => 'RDV : ' . ($motif ?? 'Consultation programmée'),
                'date_queue'       => $today,
            ]);

            return $queue;
        } catch (\Exception $e) {
            \Log::warning('Erreur syncWithWaitingQueue: ' . $e->getMessage());
            return null;
        }
    }
}
