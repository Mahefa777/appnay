<?php

namespace App\Http\Controllers;

use App\Models\PatientInsurance;
use Illuminate\Http\Request;

class PatientInsuranceController extends Controller
{
    public function index()
    {
        $records = PatientInsurance::with(['patient', 'insurance'])->get();
        return response()->json($records);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'insurance_id' => 'required|exists:insurances,id',
            'policy_number' => 'required|string|max:255',
            'valid_from' => 'nullable|date',
            'valid_until' => 'nullable|date|after_or_equal:valid_from',
            'is_primary' => 'boolean',
        ]);

        if ($validated['is_primary'] ?? false) {
            PatientInsurance::where('patient_id', $validated['patient_id'])
                ->where('is_primary', true)
                ->update(['is_primary' => false]);
        }

        $record = PatientInsurance::create($validated);
        return response()->json($record->load(['patient', 'insurance']), 201);
    }

    public function show(PatientInsurance $patientInsurance)
    {
        return response()->json($patientInsurance->load(['patient', 'insurance']));
    }

    public function update(Request $request, PatientInsurance $patientInsurance)
    {
        $validated = $request->validate([
            'patient_id' => 'sometimes|required|exists:patients,id',
            'insurance_id' => 'sometimes|required|exists:insurances,id',
            'policy_number' => 'sometimes|required|string|max:255',
            'valid_from' => 'nullable|date',
            'valid_until' => 'nullable|date|after_or_equal:valid_from',
            'is_primary' => 'boolean',
        ]);

        if (($validated['is_primary'] ?? false) && !$patientInsurance->is_primary) {
            PatientInsurance::where('patient_id', $patientInsurance->patient_id)
                ->where('is_primary', true)
                ->update(['is_primary' => false]);
        }

        $patientInsurance->update($validated);
        return response()->json($patientInsurance->load(['patient', 'insurance']));
    }

    public function destroy(PatientInsurance $patientInsurance)
    {
        $patientInsurance->delete();
        return response()->json(null, 204);
    }

    public function getByPatient($patientId)
    {
        $records = PatientInsurance::with(['insurance'])
            ->where('patient_id', $patientId)
            ->get();
        return response()->json($records);
    }

    public function getByInsurance($insuranceId)
    {
        $records = PatientInsurance::with(['patient'])
            ->where('insurance_id', $insuranceId)
            ->get();
        return response()->json($records);
    }
}
