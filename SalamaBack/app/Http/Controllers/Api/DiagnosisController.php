<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Diagnosis;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class DiagnosisController extends Controller
{
    public function index(): JsonResponse
    {
        $diagnoses = Diagnosis::with(['patient', 'doctor', 'consultation'])->get();

        return response()->json([
            'success' => true,
            'data' => $diagnoses
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:doctors,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'diagnosis_code' => 'nullable|string|max:20',
            'diagnosis_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'severity' => 'nullable|in:mild,moderate,severe',
            'status' => 'sometimes|in:active,resolved,chronic',
            'diagnosis_date' => 'required|date',
            'treatment_plan' => 'nullable|string',
            'notes' => 'nullable|string'
        ]);

        $diagnosis = Diagnosis::create($validated);
        $diagnosis->load(['patient', 'doctor', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $diagnosis,
            'message' => 'Diagnostic créé avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $diagnosis = Diagnosis::with(['patient', 'doctor', 'consultation'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $diagnosis
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $diagnosis = Diagnosis::findOrFail($id);

        $validated = $request->validate([
            'patient_id' => 'sometimes|exists:patients,id',
            'doctor_id' => 'sometimes|exists:doctors,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'diagnosis_code' => 'nullable|string|max:20',
            'diagnosis_name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'severity' => 'nullable|in:mild,moderate,severe',
            'status' => 'sometimes|in:active,resolved,chronic',
            'diagnosis_date' => 'sometimes|date',
            'treatment_plan' => 'nullable|string',
            'notes' => 'nullable|string'
        ]);

        $diagnosis->update($validated);
        $diagnosis->load(['patient', 'doctor', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $diagnosis,
            'message' => 'Diagnostic mis à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $diagnosis = Diagnosis::findOrFail($id);
        $diagnosis->delete();

        return response()->json([
            'success' => true,
            'message' => 'Diagnostic supprimé avec succès'
        ]);
    }
}
