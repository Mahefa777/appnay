<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PrescriptionController extends Controller
{
    public function index(): JsonResponse
    {
        $prescriptions = Prescription::with(['patient', 'doctor', 'consultation'])->get();

        return response()->json([
            'success' => true,
            'data' => $prescriptions
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:doctors,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'prescription_date' => 'required|date',
            'medicines' => 'required|array',
            'instructions' => 'required|string',
            'status' => 'sometimes|in:active,completed,cancelled',
            'valid_until' => 'nullable|date|after:prescription_date'
        ]);

        $prescription = Prescription::create($validated);
        $prescription->load(['patient', 'doctor', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $prescription,
            'message' => 'Prescription créée avec succès'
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
            'doctor_id' => 'sometimes|exists:doctors,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'prescription_date' => 'sometimes|date',
            'medicines' => 'sometimes|array',
            'instructions' => 'sometimes|string',
            'status' => 'sometimes|in:active,completed,cancelled',
            'valid_until' => 'nullable|date|after:prescription_date'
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
