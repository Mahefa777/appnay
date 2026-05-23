<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Staff;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class StaffController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Staff::query();

        // Filtrage par statut
        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        // Filtrage par rôle
        if ($request->has('role')) {
            $query->where('role', $request->get('role'));
        }

        // Filtrage par spécialisation
        if ($request->has('specialization')) {
            $query->where('specialization', 'LIKE', '%' . $request->get('specialization') . '%');
        }

        // Filtrage par département
        if ($request->has('department')) {
            $query->where('department', 'LIKE', '%' . $request->get('department') . '%');
        }

        // Filtrage par date d'embauche
        if ($request->has('hire_date_from')) {
            $query->whereDate('hire_date', '>=', $request->get('hire_date_from'));
        }
        if ($request->has('hire_date_to')) {
            $query->whereDate('hire_date', '<=', $request->get('hire_date_to'));
        }

        // Recherche
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'LIKE', "%{$search}%")
                  ->orWhere('last_name', 'LIKE', "%{$search}%")
                  ->orWhere('email', 'LIKE', "%{$search}%")
                  ->orWhere('phone', 'LIKE', "%{$search}%")
                  ->orWhere('specialization', 'LIKE', "%{$search}%")
                  ->orWhere('department', 'LIKE', "%{$search}%");
            });
        }

        // Tri
        $sortBy = $request->get('sort_by', 'last_name');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $staff = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $staff,
            'message' => 'Personnel récupéré avec succès'
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:staff,email',
            'phone' => 'nullable|string|max:20',
            'role' => 'required|in:doctor,nurse,receptionist,admin,technician,pharmacist',
            'specialization' => 'nullable|string|max:255',
            'license_number' => 'nullable|string|max:50|unique:staff,license_number',
            'hire_date' => 'required|date',
            'salary' => 'nullable|numeric|min:0',
            'address' => 'nullable|string',
            'status' => 'sometimes|in:active,inactive,on_leave',
            'working_hours' => 'nullable|array'
        ]);

        $staff = Staff::create($validated);

        return response()->json([
            'success' => true,
            'data' => $staff,
            'message' => 'Personnel créé avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $staff = Staff::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $staff
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $staff = Staff::findOrFail($id);

        $validated = $request->validate([
            'first_name' => 'sometimes|string|max:255',
            'last_name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:staff,email,' . $id,
            'phone' => 'nullable|string|max:20',
            'role' => 'sometimes|in:doctor,nurse,receptionist,admin,technician,pharmacist',
            'specialization' => 'nullable|string|max:255',
            'license_number' => 'nullable|string|max:50|unique:staff,license_number,' . $id,
            'hire_date' => 'sometimes|date',
            'salary' => 'nullable|numeric|min:0',
            'address' => 'nullable|string',
            'status' => 'sometimes|in:active,inactive,on_leave',
            'working_hours' => 'nullable|array'
        ]);

        $staff->update($validated);

        return response()->json([
            'success' => true,
            'data' => $staff,
            'message' => 'Personnel mis à jour avec succès'
        ]);
    }

    public function search(Request $request): JsonResponse
    {
        $query = $request->get('q');
        
        if (!$query || strlen($query) < 2) {
            return response()->json([
                'success' => true,
                'data' => []
            ]);
        }

        // Normalize query for better search with accents
        $normalizedQuery = mb_strtolower($query, 'UTF-8');
        
        $staff = Staff::where('status', 'active')
            ->where(function($q) use ($normalizedQuery, $query) {
                // Search with both normalized and original query for better results
                $q->whereRaw('LOWER(first_name) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(last_name) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(CONCAT(first_name, " ", last_name)) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(email) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(role) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(specialization) LIKE ?', ['%' . $normalizedQuery . '%'])
                  // Also try with original query for exact matches
                  ->orWhere('first_name', 'LIKE', '%' . $query . '%')
                  ->orWhere('last_name', 'LIKE', '%' . $query . '%')
                  ->orWhereRaw("CONCAT(first_name, ' ', last_name) LIKE ?", ['%' . $query . '%'])
                  ->orWhere('email', 'LIKE', '%' . $query . '%')
                  ->orWhere('role', 'LIKE', '%' . $query . '%')
                  ->orWhere('specialization', 'LIKE', '%' . $query . '%');
            })
            ->limit(10)
            ->get(['id', 'first_name', 'last_name', 'email', 'role', 'specialization']);

        // Add full_name field for display
        $staffWithFullName = $staff->map(function($person) {
            $person->name = $person->first_name . ' ' . $person->last_name;
            return $person;
        });

        return response()->json([
            'success' => true,
            'data' => $staffWithFullName
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $staff = Staff::findOrFail($id);
        $staff->delete();

        return response()->json([
            'success' => true,
            'message' => 'Personnel supprimé avec succès'
        ]);
    }
}
