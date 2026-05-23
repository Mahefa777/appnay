<?php

namespace App\Http\Controllers;

use App\Models\Admission;
use Illuminate\Http\Request;

class AdmissionController extends Controller
{
    public function index()
    {
        return response()->json(Admission::with(['patient', 'doctor', 'department'])->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'doctor_id' => 'required|exists:doctors,id',
            'department_id' => 'nullable|exists:departments,id',
            'admission_date' => 'required|date',
            'discharge_date' => 'nullable|date|after_or_equal:admission_date',
            'room_number' => 'nullable|string|max:50',
            'bed_number' => 'nullable|string|max:50',
            'reason' => 'required|string',
            'status' => 'in:admitted,discharged,transferred',
            'notes' => 'nullable|string',
        ]);

        $admission = Admission::create($validated);
        return response()->json($admission, 201);
    }

    public function show(Admission $admission)
    {
        return response()->json($admission->load('patient', 'doctor', 'department'));
    }

    public function update(Request $request, Admission $admission)
    {
        $validated = $request->validate([
            'discharge_date' => 'nullable|date|after_or_equal:admission_date',
            'room_number' => 'nullable|string|max:50',
            'bed_number' => 'nullable|string|max:50',
            'status' => 'sometimes|in:admitted,discharged,transferred',
            'notes' => 'nullable|string',
        ]);

        $admission->update($validated);
        return response()->json($admission);
    }

    public function destroy(Admission $admission)
    {
        $admission->delete();
        return response()->json(null, 204);
    }
}