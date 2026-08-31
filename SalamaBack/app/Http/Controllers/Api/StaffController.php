<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Personnel;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class StaffController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Personnel::query();

        // Filtrage par statut
        if ($request->has('status')) {
            $query->where('is_active', $request->get('status') === 'active');
        }

        // Filtrage par rôle
        if ($request->has('role')) {
            $query->where('poste', $request->get('role'));
        }

        // Recherche
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('nom', 'LIKE', "%{$search}%")
                  ->orWhere('prenom', 'LIKE', "%{$search}%")
                  ->orWhere('email', 'LIKE', "%{$search}%");
            });
        }

        // Tri
        $sortBy = $request->get('sort_by', 'nom');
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
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'email' => 'nullable|email|unique:personnel,email',
            'poste' => 'required|in:medecin,docteur,infirmiere,pharmacien,admin,gerant,responsable',
            'password' => 'required|string|min:6',
        ], [
            'email.unique' => 'Cet email est déjà utilisé par un autre membre du personnel.'
        ]);

        $staff = Personnel::create([
            'nom' => strtoupper($validated['nom']),
            'prenom' => ucfirst(strtolower($validated['prenom'])),
            'email' => $validated['email'],
            'poste' => $validated['poste'],
            'password' => bcrypt($validated['password']),
            'is_active' => true,
            'actif' => true,
        ]);

        return response()->json([
            'success' => true,
            'data' => $staff,
            'message' => 'Personnel créé avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $staff = Personnel::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $staff
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $staff = Personnel::findOrFail($id);

        $validated = $request->validate([
            'nom' => 'sometimes|string|max:255',
            'prenom' => 'sometimes|string|max:255',
            'email' => [
                'sometimes',
                'nullable',
                'email',
                Rule::unique('personnel', 'email')->ignore($id),
            ],
            'poste' => 'sometimes|in:medecin,docteur,infirmiere,pharmacien,admin,gerant,responsable',
            'is_active' => 'sometimes|boolean',
        ], [
            'email.unique' => 'Cet email est déjà utilisé par un autre membre du personnel.'
        ]);

        if (isset($validated['nom'])) {
            $validated['nom'] = strtoupper($validated['nom']);
        }
        if (isset($validated['prenom'])) {
            $validated['prenom'] = ucfirst(strtolower($validated['prenom']));
        }
        if (isset($validated['is_active'])) {
            $validated['actif'] = $validated['is_active'];
        }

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

        $staff = Personnel::where('is_active', true)
            ->where(function($q) use ($normalizedQuery, $query) {
                // Search with both normalized and original query for better results
                $q->whereRaw('LOWER(nom) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(prenom) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(CONCAT(prenom, " ", nom)) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(email) LIKE ?', ['%' . $normalizedQuery . '%'])
                  ->orWhereRaw('LOWER(poste) LIKE ?', ['%' . $normalizedQuery . '%'])
                  // Also try with original query for exact matches
                  ->orWhere('nom', 'LIKE', '%' . $query . '%')
                  ->orWhere('prenom', 'LIKE', '%' . $query . '%')
                  ->orWhereRaw("CONCAT(prenom, ' ', nom) LIKE ?", ['%' . $query . '%'])
                  ->orWhere('email', 'LIKE', '%' . $query . '%')
                  ->orWhere('poste', 'LIKE', '%' . $query . '%');
            })
            ->limit(10)
            ->get(['id', 'nom', 'prenom', 'email', 'poste']);

        // Add full_name field for display
        $staffWithFullName = $staff->map(function($person) {
            $person->name = $person->prenom . ' ' . $person->nom;
            $person->first_name = $person->prenom;
            $person->last_name = $person->nom;
            $person->role = $person->poste;
            return $person;
        });

        return response()->json([
            'success' => true,
            'data' => $staffWithFullName
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $staff = Personnel::findOrFail($id);
        $staff->delete();

        return response()->json([
            'success' => true,
            'message' => 'Personnel supprimé avec succès'
        ]);
    }
}
