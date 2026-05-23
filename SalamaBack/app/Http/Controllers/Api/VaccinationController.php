<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vaccination;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class VaccinationController extends Controller
{
    public function index(): JsonResponse
    {
        $vaccinations = Vaccination::with(['patient', 'doctor'])->get();

        return response()->json([
            'success' => true,
            'data' => $vaccinations
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:doctors,id',
            'vaccine_name' => 'required|string|max:255',
            'vaccine_type' => 'nullable|string|max:255',
            'vaccination_date' => 'required|date',
            'next_dose_date' => 'nullable|date|after:vaccination_date',
            'dose_number' => 'required|integer|min:1',
            'total_doses' => 'nullable|integer|min:1',
            'batch_number' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
            'status' => 'sometimes|in:scheduled,administered,cancelled'
        ]);

        $vaccination = Vaccination::create($validated);
        $vaccination->load(['patient', 'doctor']);

        return response()->json([
            'success' => true,
            'data' => $vaccination,
            'message' => 'Vaccination créée avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $vaccination = Vaccination::with(['patient', 'doctor'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $vaccination
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $vaccination = Vaccination::findOrFail($id);

        $validated = $request->validate([
            'patient_id' => 'sometimes|exists:patients,id',
            'doctor_id' => 'sometimes|exists:doctors,id',
            'vaccine_name' => 'sometimes|string|max:255',
            'vaccine_type' => 'nullable|string|max:255',
            'vaccination_date' => 'sometimes|date',
            'next_dose_date' => 'nullable|date|after:vaccination_date',
            'dose_number' => 'sometimes|integer|min:1',
            'total_doses' => 'nullable|integer|min:1',
            'batch_number' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
            'status' => 'sometimes|in:scheduled,administered,cancelled'
        ]);

        $vaccination->update($validated);
        $vaccination->load(['patient', 'doctor']);

        return response()->json([
            'success' => true,
            'data' => $vaccination,
            'message' => 'Vaccination mise à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $vaccination = Vaccination::findOrFail($id);
        $vaccination->delete();

        return response()->json([
            'success' => true,
            'message' => 'Vaccination supprimée avec succès'
        ]);
    }
}
