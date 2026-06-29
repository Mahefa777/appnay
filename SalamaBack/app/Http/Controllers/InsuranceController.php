<?php

namespace App\Http\Controllers;

use App\Models\Insurance;
use Illuminate\Http\Request;

class InsuranceController extends Controller
{
    public function index(Request $request)
    {
        $query = Insurance::query();
        
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('contact_email', 'LIKE', "%{$search}%")
                  ->orWhere('contact_phone', 'LIKE', "%{$search}%");
            });
        }
        
        if ($request->filled('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }
        
        $perPage = $request->get('per_page', 20);
        return response()->json($query->paginate($perPage));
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
        try {
            $insurance->delete();
            return response()->json(null, 204);
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() == '23000') {
                return response()->json([
                    'success' => false,
                    'message' => 'Cette assurance est liée à des patients et ne peut pas être supprimée. Désactivez-la plutôt.'
                ], 409);
            }
            throw $e;
        }
    }
}