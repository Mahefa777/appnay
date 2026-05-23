<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LaboratoryTest;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class LaboratoryTestController extends Controller
{
    public function index(): JsonResponse
    {
        $tests = LaboratoryTest::with(['patient', 'doctor', 'consultation'])->get();

        return response()->json([
            'success' => true,
            'data' => $tests
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:doctors,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'test_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'test_date' => 'required|datetime',
            'result_date' => 'nullable|datetime|after_or_equal:test_date',
            'status' => 'sometimes|in:ordered,in_progress,completed,cancelled',
            'results' => 'nullable|array',
            'notes' => 'nullable|string'
        ]);

        $test = LaboratoryTest::create($validated);
        $test->load(['patient', 'doctor', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $test,
            'message' => 'Test de laboratoire créé avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $test = LaboratoryTest::with(['patient', 'doctor', 'consultation'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $test
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $test = LaboratoryTest::findOrFail($id);

        $validated = $request->validate([
            'patient_id' => 'sometimes|exists:patients,id',
            'doctor_id' => 'sometimes|exists:doctors,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'test_name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'test_date' => 'sometimes|datetime',
            'result_date' => 'nullable|datetime|after_or_equal:test_date',
            'status' => 'sometimes|in:ordered,in_progress,completed,cancelled',
            'results' => 'nullable|array',
            'notes' => 'nullable|string'
        ]);

        $test->update($validated);
        $test->load(['patient', 'doctor', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $test,
            'message' => 'Test de laboratoire mis à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $test = LaboratoryTest::findOrFail($id);
        $test->delete();

        return response()->json([
            'success' => true,
            'message' => 'Test de laboratoire supprimé avec succès'
        ]);
    }
}
