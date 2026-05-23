<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AppointmentController extends Controller
{
    public function index(): JsonResponse
    {
        $appointments = Appointment::with(['patient', 'doctor'])->get();

        return response()->json([
            'success' => true,
            'data' => $appointments
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:doctors,id',
            'appointment_date' => 'required|date',
            'appointment_time' => 'required|string',
            'status' => 'sometimes|in:scheduled,confirmed,cancelled,completed',
            'reason' => 'nullable|string',
            'notes' => 'nullable|string',
            'consultation_fee' => 'nullable|numeric|min:0',
            'payment_status' => 'sometimes|in:pending,paid,unpaid'
        ]);

        $appointment = Appointment::create($validated);
        $appointment->load(['patient', 'doctor']);

        return response()->json([
            'success' => true,
            'data' => $appointment,
            'message' => 'Rendez-vous créé avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $appointment = Appointment::with(['patient', 'doctor'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $appointment
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $appointment = Appointment::findOrFail($id);

        $validated = $request->validate([
            'patient_id' => 'sometimes|exists:patients,id',
            'doctor_id' => 'sometimes|exists:doctors,id',
            'appointment_date' => 'sometimes|date',
            'appointment_time' => 'sometimes|string',
            'status' => 'sometimes|in:scheduled,confirmed,cancelled,completed',
            'reason' => 'nullable|string',
            'notes' => 'nullable|string',
            'consultation_fee' => 'nullable|numeric|min:0',
            'payment_status' => 'sometimes|in:pending,paid,unpaid'
        ]);

        $appointment->update($validated);
        $appointment->load(['patient', 'doctor']);

        return response()->json([
            'success' => true,
            'data' => $appointment,
            'message' => 'Rendez-vous mis à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $appointment = Appointment::findOrFail($id);
        $appointment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Rendez-vous supprimé avec succès'
        ]);
    }

    public function getByPatient($patientId): JsonResponse
    {
        $appointments = Appointment::with(['doctor'])
            ->where('patient_id', $patientId)
            ->orderBy('appointment_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $appointments
        ]);
    }
}
