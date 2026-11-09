<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PrescriptionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Prescription::with(['patient', 'doctor', 'consultation']);

        if ($request->filled('patient_id')) {
            $query->where('patient_id', $request->patient_id);
        }
        if ($request->filled('consultation_id')) {
            $query->where('consultation_id', $request->consultation_id);
        }

        $prescriptions = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $prescriptions
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'nullable|exists:doctors,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'prescription_date' => 'required|date',
            'medicines' => 'required|array',
            'instructions' => 'nullable|string',
            'status' => 'sometimes|in:active,completed,cancelled',
            'valid_until' => 'nullable|date'
        ]);

        if (empty($validated['doctor_id'])) {
            if (!empty($validated['consultation_id'])) {
                $consultation = \App\Models\Consultation::find($validated['consultation_id']);
                if ($consultation && $consultation->doctor_id) {
                    $validated['doctor_id'] = $consultation->doctor_id;
                }
            }
            if (empty($validated['doctor_id'])) {
                $validated['doctor_id'] = \App\Models\Doctor::first()?->id ?? 1;
            }
        }

        if (!isset($validated['instructions'])) {
            $validated['instructions'] = '';
        }

        if (empty($validated['status'])) {
            $validated['status'] = 'active';
        }

        $prescription = Prescription::create($validated);
        $prescription->load(['patient', 'doctor', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $prescription,
            'message' => 'Ordonnance créée avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $prescription = Prescription::with(['patient', 'doctor', 'consultation'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $prescription
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $prescription = Prescription::findOrFail($id);

        $validated = $request->validate([
            'patient_id' => 'sometimes|exists:patients,id',
            'doctor_id' => 'nullable|exists:doctors,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'prescription_date' => 'sometimes|date',
            'medicines' => 'sometimes|array',
            'instructions' => 'nullable|string',
            'status' => 'sometimes|in:active,completed,cancelled',
            'valid_until' => 'nullable|date'
        ]);

        $prescription->update($validated);
        $prescription->load(['patient', 'doctor', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $prescription,
            'message' => 'Prescription mise à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $prescription = Prescription::findOrFail($id);
        $prescription->delete();

        return response()->json([
            'success' => true,
            'message' => 'Prescription supprimée avec succès'
        ]);
    }
}
