<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class PatientController extends Controller
{
    /**
     * Display a paginated listing of patients with filters
     */
    public function index(Request $request): JsonResponse
    {
        $query = Patient::withCount(['consultations'])->with('personnel');

        $etablissementId = $request->header('X-Etablissement-Id');
        if ($etablissementId) {
            $query->where('etablissement_id', $etablissementId);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('nom', 'like', "%{$s}%")
                  ->orWhere('prenom', 'like', "%{$s}%")
                  ->orWhere('phone', 'like', "%{$s}%")
                  ->orWhere('email', 'like', "%{$s}%");
            });
        }

        if ($request->filled('sexe') && $request->sexe !== 'all') {
            $query->where('sexe', $request->sexe);
        }
        if ($request->filled('blood_type') && $request->blood_type !== 'all') {
            $query->where('blood_type', $request->blood_type);
        }
        if ($request->filled('age_min')) {
            $query->where('age', '>=', $request->age_min);
        }
        if ($request->filled('age_max')) {
            $query->where('age', '<=', $request->age_max);
        }
        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->date_fin);
        }

        $allowedSort = ['nom', 'prenom', 'age', 'created_at'];
        $sortBy      = in_array($request->get('sort_by'), $allowedSort) ? $request->get('sort_by') : 'created_at';
        $sortOrder   = $request->get('sort_order', 'desc') === 'asc' ? 'asc' : 'desc';

        $perPage  = min((int) $request->get('per_page', 20), 100);
        $patients = $query->orderBy($sortBy, $sortOrder)->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => [
                'patients'   => $patients->items(),
                'pagination' => [
                    'current_page' => $patients->currentPage(),
                    'last_page'    => $patients->lastPage(),
                    'per_page'     => $patients->perPage(),
                    'total'        => $patients->total(),
                    'from'         => $patients->firstItem(),
                    'to'           => $patients->lastItem(),
                ]
            ]
        ]);
    }

    /**
     * Store a newly created patient
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), Patient::validationRules());

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $data = $validator->validated();

            try {
                $personnel = $request->user();
                if ($personnel) {
                    $data['personnel_id']      = $personnel->id ?? null;
                    $data['etablissement_id']  = $personnel->etablissement_id ?? $request->header('X-Etablissement-Id') ?? $request->header('X-Etablissement');
                }
            } catch (\Exception $e) {}

            $patient = Patient::create($data);

            DB::commit();

            $subscription = \App\Models\Etablissement::find($patient->etablissement_id)?->activeSubscription;
            if ($subscription) {
                $subscription->incrementUsage('patients');
            }

            return response()->json([
                'success' => true,
                'message' => 'Patient créé avec succès',
                'data'    => $patient
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du patient',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified patient with complete medical history
     */
    public function show($id): JsonResponse
    {
        $patient = Patient::find($id);
        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $patient->load([
            'consultations' => function ($query) {
                $query->orderBy('date', 'desc');
            },
            'consultations.createdBy',
            'analyses' => function ($query) {
                $query->orderBy('date_analyse', 'desc');
            },
            'analyses.createdBy',
            'traitements' => function ($query) {
                $query->orderBy('date', 'desc');
            },
            'traitements.medicamentObj',
            'traitements.createdBy',
            'echoCpn' => function ($query) {
                $query->orderBy('created_at', 'desc');
            },
            'echoCpn.createdBy',
        ]);

        return response()->json([
            'success' => true,
            'data' => $patient
        ]);
    }

    /**
     * Update the specified patient
     */
    public function update(Request $request, $id): JsonResponse
    {
        $patient = Patient::find($id);
        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $validator = Validator::make($request->all(), Patient::validationRulesUpdate());

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();
            $patient->update($validator->validated());
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Patient mis à jour avec succès',
                'data'    => $patient
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du patient',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Toggle urgence status for a patient
     */
    public function toggleUrgence($id): JsonResponse
    {
        try {
            $patient = Patient::find($id);
            if (!$patient) {
                return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
            }

            $patient->urgence = !$patient->urgence;
            $patient->save();

            return response()->json([
                'success' => true,
                'message' => $patient->urgence ? 'Patient passé en mode urgence' : 'Patient retiré du mode urgence',
                'data'    => ['urgence' => $patient->urgence],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du changement de statut urgence',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified patient (soft delete)
     */
    public function destroy($id): JsonResponse
    {
        try {
            $patient = Patient::find($id);
            if (!$patient) {
                return response()->json([
                    'success' => false,
                    'message' => 'Patient introuvable'
                ], 404);
            }

            $etablissementId = $patient->etablissement_id;
            $patient->delete();

            $subscription = \App\Models\Etablissement::find($etablissementId)?->activeSubscription;
            if ($subscription) {
                $subscription->decrementUsage('patients');
            }

            return response()->json([
                'success' => true,
                'message' => 'Patient supprimé avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du patient',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get patient complete medical record for PDF export
     */
    public function dossierMedical($id): JsonResponse
    {
        $patient = Patient::find($id);
        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $patient->load([
            'consultations' => function ($query) {
                $query->orderBy('date', 'desc');
            },
            'consultations.createdBy',
            'analyses' => function ($query) {
                $query->orderBy('date_analyse', 'desc');
            },
            'analyses.resultats',
            'traitements' => function ($query) {
                $query->orderBy('date', 'desc');
            },
            'traitements.medicamentObj',
            'echoCpn' => function ($query) {
                $query->orderBy('created_at', 'desc');
            },
        ]);

        $patient->loadCount(['consultations', 'analyses', 'traitements']);
        $patient->load(['lastConsultation']);

        return response()->json([
            'success' => true,
            'data' => [
                'patient' => $patient,
                'statistics' => [
                    'nb_consultations' => $patient->consultations_count,
                    'nb_analyses' => $patient->analyses_count,
                    'nb_traitements' => $patient->traitements_count,
                    'derniere_consultation' => $patient->lastConsultation->first()
                ]
            ]
        ]);
    }

    /**
     * Get patient statistics
     */
    public function statistics(Request $request): JsonResponse
    {
        $personnel = auth()->user() ?? $request->user();
        $etabId = $personnel?->etablissement_id;

        $query = Patient::selectRaw('
            COUNT(*) as total_patients,
            SUM(CASE WHEN sexe = "M" THEN 1 ELSE 0 END) as patients_hommes,
            SUM(CASE WHEN sexe = "F" THEN 1 ELSE 0 END) as patients_femmes,
            SUM(CASE WHEN MONTH(created_at) = ? AND YEAR(created_at) = ? THEN 1 ELSE 0 END) as patients_ce_mois
        ', [now()->month, now()->year]);

        if ($etabId) {
            $query->where('etablissement_id', $etabId);
        }

        $stats = $query->first();

        return response()->json(['success' => true, 'data' => $stats]);
    }

    /**
     * Search patients with advanced filters
     */
    public function search(Request $request): JsonResponse
    {
        $query = Patient::withCount(['consultations']);

        // Advanced search
        if ($request->filled('q')) {
            $search = $request->q;
            $query->where(function ($q) use ($search) {
                    $q->where('nom', 'like', "%{$search}%")
                      ->orWhere('prenom', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('address', 'like', "%{$search}%");
            });
        }

        // Filter by blood type
        if ($request->filled('blood_type')) {
            $query->where('blood_type', $request->blood_type);
        }

        // Filter by age range with date_of_birth
        if ($request->filled('age_min')) {
            $query->where('date_of_birth', '<=', now()->subYears($request->age_min));
        }
        if ($request->filled('age_max')) {
            $query->where('date_of_birth', '>=', now()->subYears($request->age_max));
        }

        // Filter by registration date
        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->date_fin);
        }

        // Filter by active status
        if ($request->filled('actif')) {
            $query->where('actif', $request->boolean('actif'));
        }

        // Filter by consultation count
        if ($request->filled('consultations_min')) {
            $query->whereHas('consultations', function ($q) use ($request) {
                $q->havingRaw('COUNT(*) >= ?', [$request->consultations_min]);
            });
        }

        // Sort options
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        
        if (in_array($sortBy, ['name', 'created_at', 'date_of_birth'])) {
            $query->orderBy($sortBy, $sortOrder);
        }

        $patients = $query->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => [
                'patients' => $patients->items(),
                'pagination' => [
                    'current_page' => $patients->currentPage(),
                    'last_page' => $patients->lastPage(),
                    'per_page' => $patients->perPage(),
                    'total' => $patients->total(),
                    'from' => $patients->firstItem(),
                    'to' => $patients->lastItem()
                ]
            ]
        ]);
    }

    /**
     * Get patient's upcoming appointments
     */
    public function upcomingAppointments($id): JsonResponse
    {
        $patient = Patient::find($id);
        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $appointments = $patient->rdv()
            ->where('date_rdv', '>=', now())
            ->orderBy('date_rdv')
            ->with(['utilisateur'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $appointments
        ]);
    }

    /**
     * Get patient's medical summary
     */
    public function medicalSummary($id): JsonResponse
    {
        $patient = Patient::withCount([
                'consultations', 'analyses', 'traitements', 'echoCpn', 'rdv'
            ])
            ->with([
                'lastConsultation',
                'rdv' => fn($q) => $q->where('date_rdv', '>=', now())->orderBy('date_rdv'),
                'analyses.resultats' => fn($q) => $q->orderBy('date_analyse', 'desc')->take(5),
                'traitements' => fn($q) => $q->where('statut', 'en_cours')
                    ->with(['medicamentObj'])
                    ->orderBy('date', 'desc'),
            ])
            ->find($id);

        if (!$patient) {
            return response()->json(['success' => false, 'message' => 'Patient introuvable'], 404);
        }

        $summary = [
            'patient' => $patient,
            'derniere_consultation' => $patient->lastConsultation->first(),
            'statistiques' => [
                'nb_consultations' => $patient->consultations_count,
                'nb_analyses' => $patient->analyses_count,
                'nb_traitements' => $patient->traitements_count,
                'nb_echo_cpn' => $patient->echo_cpn_count,
                'nb_rdv' => $patient->rdv_count,
            ],
            'prochain_rdv' => $patient->rdv->first(),
            'dernieres_analyses' => $patient->analyses,
            'traitements_en_cours' => $patient->traitements,
        ];

        return response()->json([
            'success' => true,
            'data' => $summary
        ]);
    }

    /**
     * Bulk update patients
     */
    public function bulkUpdate(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'patient_ids' => 'required|array',
            'patient_ids.*' => 'exists:patients,id',
            'updates' => 'required|array',
            'updates.*' => 'string|max:255'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        $allowedFields = ['urgence', 'is_active', 'actif', 'notes', 'etablissement_id'];
        $updates = array_intersect_key($request->updates, array_flip($allowedFields));
        if (empty($updates)) {
            return response()->json(['success' => false, 'message' => 'Aucun champ valide fourni'], 422);
        }

        try {
            DB::beginTransaction();

            $updated = Patient::whereIn('id', $request->patient_ids)
                ->update($updates);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => "{$updated} patient(s) mis à jour(s) avec succès",
                'data' => ['updated_count' => $updated]
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour groupée',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export patients data
     */
    public function export(Request $request): JsonResponse
    {
        $query = Patient::withCount(['consultations', 'analyses'])
            ->with('lastConsultation');

        // Apply same filters as search
        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->date_fin);
        }
        if ($request->filled('actif')) {
            $query->where('actif', $request->boolean('actif'));
        }

        $exportData = [];
        $query->orderBy('created_at', 'desc')->chunk(200, function ($patients) use (&$exportData) {
            foreach ($patients as $patient) {
                $exportData[] = [
                    'ID' => $patient->id,
                    'Nom' => $patient->nom ?? '',
                    'Prénom' => $patient->prenom ?? '',
                    'Âge' => $patient->age ?? 0,
                    'Sexe' => $patient->sexe ?? '',
                    'Téléphone' => $patient->phone ?? '',
                    'Email' => $patient->email ?? '',
                    'Adresse' => $patient->address ?? '',
                    'Profession' => $patient->profession ?? '',
                    'Groupe Sanguin' => $patient->groupe_sanguin ?? $patient->blood_type ?? '',
                    'Date de Naissance' => $patient->date_of_birth?->format('Y-m-d') ?? '',
                    'Date Création' => $patient->created_at->format('Y-m-d H:i:s'),
                    'Nb Consultations' => $patient->consultations_count,
                    'Nb Analyses' => $patient->analyses_count,
                    'Dernière Consultation' => $patient->lastConsultation->first()?->date ?? '',
                ];
            }
        });

        return response()->json([
            'success' => true,
            'data' => $exportData,
            'filename' => 'patients_' . now()->format('Y-m-d') . '.csv'
        ]);
    }
}
