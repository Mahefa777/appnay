<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\CleansPatientAttributes;
use App\Models\Consultation;
use App\Models\Etablissement;
use App\Services\CareSessionService;
use App\Services\BillableItemService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ConsultationController extends Controller
{
    use CleansPatientAttributes;

    public function __construct(
        protected CareSessionService $sessionService,
        protected BillableItemService $billableItemService
    ) {}
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Consultation::with(['patient', 'doctor', 'personnel']);

            // ── Filtre par établissement (isolation des données) ──
            $etabId = $request->header('X-Etablissement-Id') ?? $request->get('etablissement_id');
            $personnel = auth()->user() ?? $request->user();
            if (!$etabId && $personnel && !empty($personnel->etablissement_id)) {
                $etabId = $personnel->etablissement_id;
            }
            if ($etabId) {
                $query->where('etablissement_id', $etabId);
            }

            // Filtrage par patient
            if ($request->filled('patient_id')) {
                $query->where('patient_id', $request->get('patient_id'));
            }

            // Filtrage par médecin
            if ($request->filled('doctor_id')) {
                $query->where('doctor_id', $request->get('doctor_id'));
            }

            // Filtrage par date
            if ($request->filled('date_from')) {
                $query->whereDate('date', '>=', $request->get('date_from'));
            }
            if ($request->filled('date_to')) {
                $query->whereDate('date', '<=', $request->get('date_to'));
            }
            if ($request->filled('date')) {
                $query->whereDate('date', $request->get('date'));
            }

            // Filtrage par statut_paiement — frontend envoie 'statut_paiement' ou 'payment_status'
            $statutPaiement = $request->filled('statut_paiement') ? $request->get('statut_paiement')
                : ($request->filled('payment_status') ? $request->get('payment_status') : null);
            if ($statutPaiement) {
                $query->where('statut_paiement', $statutPaiement);
            }

            // Filtrage par type de consultation
            if ($request->filled('type')) {
                $query->where('type_consultation', $request->get('type'));
            }

            // Recherche sur les colonnes existantes dans la table
            $search = $request->get('search');
            if ($search !== null && $search !== '') {
                $query->where(function ($q) use ($search) {
                    $q->where('motif', 'LIKE', "%{$search}%")
                      ->orWhere('diagnostic', 'LIKE', "%{$search}%")
                      ->orWhere('traitement', 'LIKE', "%{$search}%")
                      ->orWhere('symptomes', 'LIKE', "%{$search}%")
                      ->orWhere('motif', 'LIKE', "%{$search}%")
                      ->orWhere('nom', 'LIKE', "%{$search}%")
                      ->orWhere('prenom', 'LIKE', "%{$search}%")
                      ->orWhere('telephone', 'LIKE', "%{$search}%");
                });
            }

            // Tri sur les colonnes existantes
            $sortBy = $request->get('sort_by', 'date');
            $sortOrder = $request->get('sort_order', 'desc');
            if (in_array($sortBy, ['date', 'heure', 'created_at', 'nom', 'prenom', 'statut'])) {
                $query->orderBy($sortBy, $sortOrder);
            } else {
                // Par défaut, trier par date décroissante
                $query->orderBy('date', 'desc');
            }

            // Pagination — frontend envoie 'limit', Laravel utilise 'per_page'
            $perPage = min((int) $request->get('limit', $request->get('per_page', 15)), 100);
            $page = $request->get('page', 1);
            $consultations = $query->paginate($perPage, ['*'], 'page', $page);

            return response()->json([
                'success' => true,
                'data' => $consultations,
                'message' => 'Consultations récupérées avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des consultations: ' . $e->getMessage()
            ], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        // Constantes vitales saisies « à la française » ("38,5", "61,5") : on
        // convertit avant la validation `numeric` / `integer`.
        $this->normalizeNumericRequestInput($request, ['age', 'poids', 'taille', 'temperature', 'spo2', 'fc']);

        $validated = $request->validate(Consultation::validationRules());
        $validated['personnel_id'] = auth()->id();
        // Remove doctor_id to prevent FK constraint violation since auth()->id() is a Personnel, not a Doctor
        unset($validated['doctor_id']);

        if (isset($validated['consultation_time']) && strlen($validated['consultation_time']) == 5) {
            $validated['consultation_time'] .= ':00';
        }

        // ── Déterminer l'etablissement_id AVANT de créer le patient (nécessaire pour le patient aussi) ──
        if (empty($validated['etablissement_id'])) {
            $etabId = null;
            if ($request->header('X-Etablissement-Id')) {
                $etabId = $request->header('X-Etablissement-Id');
            } elseif ($request->header('X-Etablissement-Token')) {
                $token = $request->header('X-Etablissement-Token');
                $et = Etablissement::where('token_permanent', $token)->first();
                if ($et) $etabId = $et->id;
            } elseif (auth('etablissement')->check()) {
                $etabId = auth('etablissement')->id();
            } elseif (auth()->check() && auth()->user()->etablissement_id) {
                $etabId = auth()->user()->etablissement_id;
            }
            if ($etabId) {
                $validated['etablissement_id'] = $etabId;
            }
        }

        if (empty($validated['etablissement_id'])) {
            return response()->json([
                'success' => false,
                'message' => 'Etablissement non spécifié. Veuillez fournir `etablissement_id` ou le token d\'établissement dans l\'en-tête.'
            ], 422);
        }

        // ── Créer/retrouver le patient dans la table `patients` ──
        try {
            $patient = null;
            
            if (!empty($validated['patient_id'])) {
                $patient = \App\Models\Patient::find($validated['patient_id']);
                if ($patient) {
                    // S'assurer que les champs requis pour la consultation sont bien présents
                    $validated['nom'] = $validated['nom'] ?? $patient->nom;
                    $validated['prenom'] = $validated['prenom'] ?? $patient->prenom;
                    $validated['age'] = $validated['age'] ?? $patient->age;
                    $validated['sexe'] = $validated['sexe'] ?? $patient->sexe;

                    // La fiche du patient existant reste modifiable dans le formulaire :
                    // on repercute les corrections saisies sur le dossier patient
                    // (les valeurs vides sont ignorées pour ne rien écraser).
                    $corrections = $this->cleanPatientAttributes([
                        'nom'              => $validated['nom']         ?? null,
                        'prenom'           => $validated['prenom']      ?? null,
                        'age'              => $validated['age']         ?? null,
                        'sexe'             => $validated['sexe']        ?? null,
                        'phone'            => $validated['telephone']   ?? null,
                        'address'          => $validated['adresse']     ?? null,
                        'profession'       => $validated['profession']  ?? null,
                        'poids'            => $validated['poids']       ?? null,
                        'taille'           => $validated['taille']      ?? null,
                        'tension'          => $validated['tension']     ?? null,
                        'temperature'      => $validated['temperature'] ?? null,
                        'spo2'             => $validated['spo2']        ?? null,
                        'fc'               => $validated['fc']          ?? null,
                        'glycemie'         => $validated['glycemie']    ?? null,
                    ]);

                    if (!empty($corrections)) {
                        try {
                            $patient->update($corrections);
                        } catch (\Exception $e) {
                            // Une correction de fiche patient ne doit jamais bloquer
                            // l'enregistrement de la consultation.
                            \Log::warning('Patient correction failed: ' . $e->getMessage());
                        }
                    }
                }
            }

            if (!$patient) {
                $patientData = $this->cleanPatientAttributes([
                    'nom'              => $validated['nom']        ?? null,
                    'prenom'           => $validated['prenom']     ?? null,
                    'age'              => $validated['age']        ?? null,
                    'sexe'             => $validated['sexe']       ?? null,
                    'gender'           => $validated['sexe']       ?? null,
                    'phone'            => $validated['telephone']  ?? null,
                    'address'          => $validated['adresse']    ?? null,
                    'profession'       => $validated['profession'] ?? null,
                    'poids'            => $validated['poids']      ?? null,
                    'taille'           => $validated['taille']     ?? null,
                    'tension'          => $validated['tension']    ?? null,
                    'temperature'      => $validated['temperature']?? null,
                    'spo2'             => $validated['spo2']       ?? null,
                    'fc'               => $validated['fc']         ?? null,
                    'glycemie'         => $validated['glycemie']   ?? null,
                    'etablissement_id' => $validated['etablissement_id'] ?? null,
                    'personnel_id'     => $validated['personnel_id']  ?? null,
                ], dropEmpty: false);

                $patient = \App\Models\Patient::where('nom', $validated['nom'] ?? null)
                    ->where('prenom', $validated['prenom'] ?? null)
                    ->where(function($q) use ($validated) {
                        if (!empty($validated['telephone'])) $q->orWhere('phone', $validated['telephone']);
                    })
                    ->first();

                if (!$patient) {
                    $patient = \App\Models\Patient::create($patientData);
                }
            }

            $validated['patient_id'] = $patient->id;

            // ── Auto-rattachement ou création de session de soins ──
            $session = $this->sessionService->getOrCreateActiveSession(
                $patient->id,
                $validated['personnel_id'] ?? null,
                $validated['etablissement_id'] ?? null
            );
            $validated['session_id'] = $session->id;

        } catch (\Exception $e) {
            \Log::warning('Patient creation failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création/du chargement du patient: ' . $e->getMessage()
            ], 422);
        }

        // Les constantes vitales de la consultation sont stockées dans des
        // colonnes décimales : on normalise les saisies libres ("12/8", "38,5")
        // pour ne pas faire échouer la création de la consultation.
        $validated = $this->normalizeNumericAttributes($validated);

        // Sans statut de paiement explicite, la consultation reste « impayée » : une
        // valeur nulle était exclue de tous les agrégats (recettes, taux de
        // paiement, mouvements).
        if (empty($validated['statut_paiement'])) {
            $validated['statut_paiement'] = !empty($validated['payment_status'])
                ? $validated['payment_status']
                : 'impaye';
        }
        $validated['payment_status'] = $validated['statut_paiement'];

        $consultation = Consultation::create($validated);

        // ── Enregistrement de la prestation facturable (snapshot de prix automatique côté serveur) ──
        $tarifAutomatique = null;
        try {
            $item = $this->billableItemService->registerAct(
                $session,
                $consultation,
                'Consultation générale',
                'CONS-GEN',
                1,
                null,
                null,
                $validated['personnel_id'] ?? null
            );
            $tarifAutomatique = (float) $item->total_amount;
        } catch (\Exception $e) {
            \Log::warning('Billing item registration failed for consultation: ' . $e->getMessage());
        }

        // Montant automatique : le tableau de bord, les statistiques et les
        // rapports financiers lisent `consultations.montant`. Sans ce report, les
        // montants automatiques restaient hors de tous les totaux.
        if ($tarifAutomatique !== null && (!isset($validated['montant']) || $validated['montant'] === '')) {
            $consultation->montant = $tarifAutomatique;
            $consultation->save();
        }

        $consultation = Consultation::with(['patient', 'doctor', 'personnel', 'careSession'])->find($consultation->id);

        return response()->json([
            'success' => true,
            'data'    => $consultation,
            'session_id' => $session->id,
            'session_number' => $session->session_number,
            'statut'  => $consultation->statut ?? 'consultation_generale',
            'patient' => [
                'nom'        => $validated['nom']        ?? '',
                'prenom'     => $validated['prenom']     ?? '',
                'age'        => $validated['age']        ?? null,
                'sexe'       => $validated['sexe']       ?? null,
                'adresse'    => $validated['adresse']    ?? null,
                'telephone'  => $validated['telephone']  ?? null,
                'profession' => $validated['profession'] ?? null,
            ],
            'message' => 'Consultation créée avec succès'
        ], 201);
    }

    public function show(Request $request, $id): JsonResponse
    {
        $consultation = Consultation::with([
                'patient',
                'doctor',
                'personnel'
            ])
            ->findOrFail($id);

        // Isolation par établissement : sans ce contrôle, un utilisateur
        // authentifié pouvait lire n'importe quelle consultation en devinant
        // son identifiant, y compris celles d'un autre centre médical.
        $etabId = $request->user()?->etablissement_id
            ?? auth()->user()?->etablissement_id
            ?? $request->header('X-Etablissement-Id');
        if ($etabId && (int) $consultation->etablissement_id !== (int) $etabId) {
            return response()->json([
                'success' => false,
                'message' => 'Consultation introuvable',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $consultation
        ]);
    }

    public function update(Request $request, $id): JsonResponse
{
    $consultation = Consultation::findOrFail($id);

    // Constantes vitales saisies « à la française » ("38,5", "61,5") : on
    // convertit avant la validation `numeric` / `integer`.
    $this->normalizeNumericRequestInput($request, ['age', 'poids', 'taille', 'temperature', 'spo2', 'fc']);

    $validated = $request->validate(Consultation::validationRulesUpdate());

    // Fix format heure
    if (isset($validated['consultation_time'])) {
        $time = $validated['consultation_time'];
        if (strlen($time) === 5) {
            $validated['consultation_time'] = $time . ':00';
        }
    }

    // Fix format date
    foreach (['consultation_date', 'date', 'ddr', 'dpa'] as $dateField) {
        if (!empty($validated[$dateField])) {
            try {
                $validated[$dateField] = \Carbon\Carbon::parse($validated[$dateField])->format('Y-m-d');
            } catch (\Exception $e) {
                $validated[$dateField] = null;
            }
        }
    }

    // ── Mettre à jour aussi le patient ──
    try {
        if ($consultation->patient_id) {
            $patient = \App\Models\Patient::find($consultation->patient_id);
            if ($patient) {
                $patientData = $this->cleanPatientAttributes([
                    'nom'        => $validated['nom']        ?? null,
                    'prenom'     => $validated['prenom']     ?? null,
                    'age'        => $validated['age']        ?? null,
                    'sexe'       => $validated['sexe']       ?? null,
                    'phone'      => $validated['telephone']  ?? null,
                    'address'    => $validated['adresse']    ?? null,
                    'profession' => $validated['profession'] ?? null,
                    'poids'      => $validated['poids']      ?? null,
                    'taille'     => $validated['taille']     ?? null,
                    'tension'    => $validated['tension']    ?? null,
                    'temperature'=> $validated['temperature']?? null,
                    'spo2'       => $validated['spo2']       ?? null,
                    'fc'         => $validated['fc']         ?? null,
                    'glycemie'   => $validated['glycemie']   ?? null,
                ]);
                $patient->update($patientData);
            }
        }
    } catch (\Exception $e) {
        \Log::warning('Patient update failed: ' . $e->getMessage());
    }

    if (!empty($validated['payment_status']) && empty($validated['statut_paiement'])) {
        $validated['statut_paiement'] = $validated['payment_status'];
    } elseif (!empty($validated['statut_paiement']) && empty($validated['payment_status'])) {
        $validated['payment_status'] = $validated['statut_paiement'];
    }

    $consultation->update($this->normalizeNumericAttributes($validated));

        // Montant ou statut de paiement modifiés : les totaux du tableau de bord
        // et des mouvements doivent refléter la nouvelle valeur immédiatement.
        DashboardController::purgerCache($consultation->etablissement_id);

    $consultation = Consultation::with(['patient', 'doctor', 'personnel'])->find($consultation->id);

    return response()->json([
        'success' => true,
        'data' => $consultation,
        'message' => 'Consultation mise à jour avec succès'
    ]);
}

    public function destroy($id): JsonResponse
    {
        $consultation = Consultation::findOrFail($id);
        $consultation->delete();

        return response()->json([
            'success' => true,
            'message' => 'Consultation supprimée avec succès'
        ]);
    }

    /**
     * Statistiques des consultations (cartes d'agrégats de la page
     * Consultations). La route `/consultations/statistiques` est déclarée dans
     * `routes/api.php` : sans cette méthode elle renvoyait une erreur 500.
     *
     * Période : mois en cours, ou `date_debut` / `date_fin` en paramètre.
     */
    public function statistiques(Request $request): JsonResponse
    {
        $query = Consultation::query();

        // ── Filtre par établissement (isolation des données) ──
        $etabId = $request->header('X-Etablissement-Id') ?? $request->get('etablissement_id');
        $personnel = auth()->user() ?? $request->user();
        if (!$etabId && $personnel && !empty($personnel->etablissement_id)) {
            $etabId = $personnel->etablissement_id;
        }
        if ($etabId) {
            $query->where('etablissement_id', $etabId);
        }

        $hasDateFilter = $request->filled('date_debut') || $request->filled('date_fin');
        $dateDebut = $request->filled('date_debut')
            ? Carbon::parse($request->get('date_debut'))->startOfDay()
            : null;
        $dateFin = $request->filled('date_fin')
            ? Carbon::parse($request->get('date_fin'))->endOfDay()
            : null;

        $filteredQuery = function () use ($query, $dateDebut, $dateFin) {
            $q = clone $query;
            if ($dateDebut) {
                $q->whereDate('date', '>=', $dateDebut->toDateString());
            }
            if ($dateFin) {
                $q->whereDate('date', '<=', $dateFin->toDateString());
            }
            return $q;
        };

        $total = $filteredQuery()->count();
        $aujourdhui = (clone $query)->whereDate('date', now()->toDateString())->count();
        $ceMois = (clone $query)
            ->whereDate('date', '>=', now()->startOfMonth()->toDateString())
            ->whereDate('date', '<=', now()->endOfMonth()->toDateString())
            ->count();
        $patientsUniques = $filteredQuery()->distinct()->count('patient_id');

        $parStatut = $filteredQuery()
            ->selectRaw('statut, COUNT(*) as total')
            ->groupBy('statut')
            ->pluck('total', 'statut');

        $parMotif = $filteredQuery()
            ->selectRaw('type_consultation, COUNT(*) as total')
            ->groupBy('type_consultation')
            ->pluck('total', 'type_consultation');

        $montantTotal = (float) $filteredQuery()->sum('montant');
        $montantPaye  = (float) $filteredQuery()->where('statut_paiement', 'paye')->sum('montant');

        return response()->json([
            'success' => true,
            'data' => [
                'periode' => [
                    'date_debut' => $dateDebut?->toDateString(),
                    'date_fin'   => $dateFin?->toDateString(),
                ],
                'total'                  => $total,
                'aujourdhui'             => $aujourdhui,
                'ce_mois'                => $ceMois,
                'patients_uniques'       => $patientsUniques,
                'par_statut'             => $parStatut,
                'par_motif'              => $parMotif,
                'montant_total'          => $montantTotal,
                'montant_paye'           => $montantPaye,
                'montant_impaye'         => $montantTotal - $montantPaye,
            ],
        ]);
    }

    public function getByPatient(Request $request, $patientId): JsonResponse
    {
        $perPage = $request->get('per_page', 15);
        $page = $request->get('page', 1);
        $consultations = Consultation::with(['patient', 'doctor', 'personnel'])
            ->where('patient_id', $patientId)
            ->orderBy('date', 'desc')
            ->paginate($perPage, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => $consultations
        ]);
    }

    public function getByDoctor(Request $request, $doctorId): JsonResponse
    {
        $perPage = $request->get('per_page', 15);
        $page = $request->get('page', 1);
        $consultations = Consultation::with(['patient', 'doctor', 'personnel'])
            ->where('doctor_id', $doctorId)
            ->orderBy('date', 'desc')
            ->paginate($perPage, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => $consultations
        ]);
    }

    public function getByDateRange(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
        ]);

        $perPage = min((int) request()->get('per_page', 50), 200);
        $consultations = Consultation::with(['patient', 'doctor', 'personnel'])
            ->whereBetween('date', [$validated['start_date'], $validated['end_date']]);

        // Isolation par établissement : sans ce filtre, cette route renvoyait
        // les consultations de TOUS les centres à n'importe quel utilisateur
        // authentifié. Le middleware injecte l'en-tête validé par le jeton.
        $etabId = auth()->user()?->etablissement_id
            ?? \App\Models\Etablissement::where('token_permanent', request()->bearerToken() ?? '')->value('id')
            ?? request()->header('X-Etablissement-Id');
        if ($etabId) {
            $consultations->where('etablissement_id', $etabId);
        }

        $consultations->orderBy('date', 'desc')
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $consultations
        ]);
    }
}
