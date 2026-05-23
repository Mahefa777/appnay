<?php

namespace App\Http\Controllers;

use App\Models\Insurance;
use Illuminate\Http\Request;

class InsuranceController extends Controller
{
    public function index()
    {
        return response()->json(Insurance::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'contact_email' => 'nullable|email',
            'contact_phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'coverage_percentage' => 'required|numeric|min:0|max:100',
            'is_active' => 'boolean',
        ]);

        $insurance = Insurance::create($validated);
        return response()->json($insurance, 201);
    }

    public function show(Insurance $insurance)
    {
        return response()->json($insurance->load('patients'));
    }

    public function update(Request $request, Insurance $insurance)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'contact_email' => 'nullable|email',
            'contact_phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'coverage_percentage' => 'sometimes|required|numeric|min:0|max:100',
            'is_active' => 'boolean',
        ]);

        $insurance->update($validated);
        return response()->json($insurance);
    }

    public function destroy(Insurance $insurance)
    {
        $insurance->delete();
        return response()->json(null, 204);
    }
}