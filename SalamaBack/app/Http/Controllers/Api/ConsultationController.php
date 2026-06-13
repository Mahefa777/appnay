<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Consultation;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ConsultationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Consultation::with(['patient', 'doctor']);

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
                $query->whereDate('consultation_date', '>=', $request->get('date_from'));
            }
            if ($request->filled('date_to')) {
                $query->whereDate('consultation_date', '<=', $request->get('date_to'));
            }
            if ($request->filled('date')) {
                $query->whereDate('consultation_date', $request->get('date'));
            }

            // Filtrage par statut_paiement — frontend envoie 'statut' ou 'payment_status'
            $statutPaiement = $request->filled('payment_status') ? $request->get('payment_status')
                : ($request->filled('statut_paiement') ? $request->get('statut_paiement')
                : ($request->filled('statut') ? $request->get('statut') : null));
            if ($statutPaiement) {
                $query->where('payment_status', $statutPaiement);
            }

            // Filtrage par type
            if ($request->filled('type')) {
                $query->where('type_consultation', $request->get('type'));
            }

            // Recherche sur les colonnes confirmées
            $search = $request->get('search');
            if ($search !== null && $search !== '') {
                $query->where(function ($q) use ($search) {
                    $q->where('reason', 'LIKE', "%{$search}%")
                      ->orWhere('diagnosis', 'LIKE', "%{$search}%")
                      ->orWhere('treatment', 'LIKE', "%{$search}%")
                      ->orWhere('symptoms', 'LIKE', "%{$search}%")
                      ->orWhere('nom', 'LIKE', "%{$search}%")
                      ->orWhere('prenom', 'LIKE', "%{$search}%")
                      ->orWhere('telephone', 'LIKE', "%{$search}%");
                });
            }

            // Tri
            $sortBy = $request->get('sort_by', 'consultation_date');
            $sortOrder = $request->get('sort_order', 'desc');
            if (in_array($sortBy, ['consultation_date', 'consultation_time', 'created_at'])) {
                $query->orderBy($sortBy, $sortOrder);
            }

            // Pagination — frontend envoie 'limit', Laravel utilise 'per_page'
            $perPage = $request->get('limit', $request->get('per_page', 15));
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
        $validated = $request->validate(Consultation::validationRules());

        $validated['doctor_id'] = auth()->id() ?? 1;

        if (isset($validated['consultation_time']) && strlen($validated['consultation_time']) == 5) {
            $validated['consultation_time'] .= ':00';
        }

        // ── Créer le patient sans bloquer si colonnes différentes ──
        try {
            $patientData = array_filter([
                'phone'      => $validated['telephone'] ?? null,
                'profession' => $validated['profession'] ?? null,
                'age'        => $validated['age'] ?? null,
                'sexe'       => $validated['sexe'] ?? null,
                'adresse'    => $validated['adresse'] ?? null,
            ]);

            $patient = \App\Models\Patient::firstOrCreate(
                ['phone' => $validated['telephone'] ?? null],
                $patientData
            );

            $validated['patient_id'] = $patient->id;

        } catch (\Exception $e) {
            // Ne pas bloquer — créer la consultation sans patient_id
            \Log::warning('Patient creation failed: ' . $e->getMessage());
        }

        $consultation = Consultation::create($validated);
        $consultation = Consultation::with(['patient', 'doctor'])->find($consultation->id);

        return response()->json([
            'success' => true,
            'data'    => $consultation,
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

    public function show($id): JsonResponse
    {
        $consultation = Consultation::with([
                'patient', 
                'doctor'
            ])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $consultation
        ]);
    }

    public function update(Request $request, $id): JsonResponse
{
    $consultation = Consultation::findOrFail($id);

    $validated = $request->validate(Consultation::validationRulesUpdate());

    // Fix format heure
    if (isset($validated['consultation_time'])) {
        $time = $validated['consultation_time'];
        if (strlen($time) === 5) {
            $validated['consultation_time'] = $time . ':00';
        }
    }

    // Fix format date
    foreach (['consultation_date', 'ddr', 'dpa'] as $dateField) {
        if (!empty($validated[$dateField])) {
            try {
                $validated[$dateField] = \Carbon\Carbon::parse($validated[$dateField])->format('Y-m-d');
            } catch (\Exception $e) {
                $validated[$dateField] = null;
            }
        }
    }

    $consultation->update($validated);

    $consultation = Consultation::with(['patient', 'doctor'])->find($consultation->id);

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

    public function getByPatient($patientId): JsonResponse
    {
        $consultations = Consultation::with(['patient', 'doctor'])
            ->where('patient_id', $patientId)
            ->orderBy('consultation_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $consultations
        ]);
    }

    public function getByDoctor($doctorId): JsonResponse
    {
        $consultations = Consultation::with(['patient', 'doctor'])
            ->where('doctor_id', $doctorId)
            ->orderBy('consultation_date', 'desc')
            ->get();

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

        $consultations = Consultation::with(['patient', 'doctor'])
            ->whereBetween('consultation_date', [$validated['start_date'], $validated['end_date']])
            ->orderBy('consultation_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $consultations
        ]);
    }
}