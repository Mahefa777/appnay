<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Models\Utilisateur;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class PatientController extends Controller
{
    /**
     * Display a paginated listing of patients with filters
     */
    public function index(Request $request): JsonResponse
    {
        $query = Patient::with(['consultations']);

        // Search by name or phone
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // Filter by sex
        if ($request->filled('sexe')) {
            $query->where('sexe', $request->sexe);
        }

        // Filter by age range
        if ($request->filled('age_min')) {
            $query->where('age', '>=', $request->age_min);
        }
        if ($request->filled('age_max')) {
            $query->where('age', '<=', $request->age_max);
        }

        // Filter by date range
        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->date_fin);
        }

        // Pagination
        $perPage = $request->get('per_page', 20);
        $page = $request->get('page', 1);

        $patients = $query->orderBy('created_at', 'desc')
            ->paginate($perPage, ['*'], 'page', $page);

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
     * Store a newly created patient
     */
    public function store(Request $request): JsonResponse
    {
        // Utiliser directement les champs du frontend - plus besoin de mapping
        $data = $request->all();
        
        // Créer le name combiné si nécessaire
        if (isset($data['nom']) && isset($data['prenom'])) {
            $data['name'] = trim($data['prenom'] . ' ' . $data['nom']);
        }

        $validator = Validator::make($data, Patient::validationRules());

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $data = $validator->validated();
            
            // Gérer l'authentification - utiliser l'ID de l'utilisateur si disponible
            try {
                $data['created_by'] = JWTAuth::user()->id ?? null;
            } catch (\Exception $e) {
                $data['created_by'] = null;
            }

            $patient = Patient::create($data);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Patient créé avec succès',
                'data' => $patient
            ], 201);
} catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Patient creation error: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du patient',
                'error' => $e->getMessage()
            ], 500);
        }    }

    /**
     * Display the specified patient with complete medical history
     */
    public function show(Patient $patient): JsonResponse
    {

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
            'registre' => function ($query) {
                $query->orderBy('rdv', 'desc');
            },
            'registre.createdBy',
            'rdv' => function ($query) {
                $query->orderBy('date_rdv', 'desc');
            },
            'rdv.utilisateur'
        ]);

        return response()->json([
            'success' => true,
            'data' => $patient
        ]);
    }

    /**
     * Update the specified patient
     */
    public function update(Request $request, Patient $patient): JsonResponse
    {

        $validator = Validator::make($request->all(), Patient::validationRulesUpdate());

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $data = $validator->validated();
            $patient->update($data);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Patient mis à jour avec succès',
                'data' => $patient->load(['consultations', 'analyses', 'traitements'])
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du patient',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified patient (soft delete)
     */
    public function destroy(Patient $patient): JsonResponse
    {

        try {
            DB::beginTransaction();

            $patient->delete();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Patient supprimé avec succès'
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            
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
    public function dossierMedical(Patient $patient): JsonResponse
    {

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
            'registre' => function ($query) {
                $query->orderBy('rdv', 'desc');
            }
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'patient' => $patient,
                'statistics' => [
                    'nb_consultations' => $patient->nb_consultations,
                    'nb_analyses' => $patient->nb_analyses,
                    'nb_traitements' => $patient->nb_traitements,
                    'derniere_consultation' => $patient->last_consultation
                ]
            ]
        ]);
    }

    /**
     * Get patient statistics
     */
    public function statistics(): JsonResponse
    {
        $stats = [
            'total_patients' => Patient::count(),
            'patients_hommes' => Patient::where('gender', 'male')->orWhere('gender', 'M')->count(),
            'patients_femmes' => Patient::where('gender', 'female')->orWhere('gender', 'F')->count(),
            'patients_ce_mois' => Patient::whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
            'patients_actifs' => Patient::where('actif', true)->count(),
            'moyenne_age' => 0, // Simplified to avoid complex date_of_birth SQL calculation for now
            'tranche_age_0_18' => Patient::where('date_of_birth', '>=', now()->subYears(18))->count(),
            'tranche_age_19_40' => Patient::whereBetween('date_of_birth', [now()->subYears(40), now()->subYears(19)])->count(),
            'tranche_age_41_60' => Patient::whereBetween('date_of_birth', [now()->subYears(60), now()->subYears(41)])->count(),
            'tranche_age_60_plus' => Patient::where('date_of_birth', '<', now()->subYears(60))->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }

    /**
     * Search patients with advanced filters
     */
    public function search(Request $request): JsonResponse
    {
        $query = Patient::with(['consultations', 'analyses']);

        // Advanced search
        if ($request->filled('q')) {
            $search = $request->q;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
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
    public function upcomingAppointments(Patient $patient): JsonResponse
    {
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
    public function medicalSummary(Patient $patient): JsonResponse
    {
        $summary = [
            'patient' => $patient,
            'derniere_consultation' => $patient->last_consultation,
            'statistiques' => [
                'nb_consultations' => $patient->nb_consultations,
                'nb_analyses' => $patient->nb_analyses,
                'nb_traitements' => $patient->nb_traitements,
                'nb_echo_cpn' => $patient->echoCpn()->count(),
                'nb_rdv' => $patient->rdv()->count(),
            ],
            'prochain_rdv' => $patient->rdv()
                ->where('date_rdv', '>=', now())
                ->orderBy('date_rdv')
                ->first(),
            'dernieres_analyses' => $patient->analyses()
                ->with(['resultats'])
                ->orderBy('date_analyse', 'desc')
                ->take(5)
                ->get(),
            'traitements_en_cours' => $patient->traitements()
                ->where('statut', 'en_cours')
                ->with(['medicamentObj'])
                ->orderBy('date', 'desc')
                ->get(),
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

        try {
            DB::beginTransaction();

            $updated = Patient::whereIn('id', $request->patient_ids)
                ->update($request->updates);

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
        $query = Patient::with(['consultations', 'analyses']);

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

        $patients = $query->orderBy('created_at', 'desc')->get();
        
        $exportData = $patients->map(function ($patient) {
            return [
                'ID' => $patient->id,
                'Nom' => $patient->nom ?? '',
                'Prénom' => $patient->prenom ?? '',
                'Âge' => $patient->age ?? 0,
                'Sexe' => $patient->sexe ?? '',
                'Téléphone' => $patient->telephone ?? $patient->phone ?? '',
                'Email' => $patient->email ?? '',
                'Adresse' => $patient->adresse ?? $patient->address ?? '',
                'Profession' => $patient->profession ?? '',
                'Groupe Sanguin' => $patient->groupe_sanguin ?? $patient->blood_type ?? '',
                'Date de Naissance' => $patient->date_of_birth?->format('Y-m-d') ?? '',
                'Date Création' => $patient->created_at->format('Y-m-d H:i:s'),
                'Nb Consultations' => $patient->nb_consultations,
                'Nb Analyses' => $patient->nb_analyses,
                'Dernière Consultation' => $patient->last_consultation?->date ?? '',
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $exportData,
            'filename' => 'patients_' . now()->format('Y-m-d') . '.csv'
        ]);
    }
}
