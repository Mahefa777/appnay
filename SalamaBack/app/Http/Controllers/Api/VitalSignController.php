<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\VitalSign;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class VitalSignController extends Controller
{
    public function index(): JsonResponse
    {
        $vitalSigns = VitalSign::with(['patient', 'consultation'])->get();

        return response()->json([
            'success' => true,
            'data' => $vitalSigns
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'measured_at' => 'required|datetime',
            'blood_pressure_systolic' => 'nullable|numeric|min:0',
            'blood_pressure_diastolic' => 'nullable|numeric|min:0',
            'heart_rate' => 'nullable|numeric|min:0',
            'temperature' => 'nullable|numeric',
            'weight' => 'nullable|numeric|min:0',
            'height' => 'nullable|numeric|min:0',
            'oxygen_saturation' => 'nullable|numeric|min:0|max:100',
            'notes' => 'nullable|string'
        ]);

        $vitalSign = VitalSign::create($validated);
        $vitalSign->load(['patient', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $vitalSign,
            'message' => 'Signes vitaux enregistrés avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $vitalSign = VitalSign::with(['patient', 'consultation'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $vitalSign
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $vitalSign = VitalSign::findOrFail($id);

        $validated = $request->validate([
            'patient_id' => 'sometimes|exists:patients,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'measured_at' => 'sometimes|datetime',
            'blood_pressure_systolic' => 'nullable|numeric|min:0',
            'blood_pressure_diastolic' => 'nullable|numeric|min:0',
            'heart_rate' => 'nullable|numeric|min:0',
            'temperature' => 'nullable|numeric',
            'weight' => 'nullable|numeric|min:0',
            'height' => 'nullable|numeric|min:0',
            'oxygen_saturation' => 'nullable|numeric|min:0|max:100',
            'notes' => 'nullable|string'
        ]);

        $vitalSign->update($validated);
        $vitalSign->load(['patient', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $vitalSign,
            'message' => 'Signes vitaux mis à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $vitalSign = VitalSign::findOrFail($id);
        $vitalSign->delete();

        return response()->json([
            'success' => true,
            'message' => 'Signes vitaux supprimés avec succès'
        ]);
    }
}
