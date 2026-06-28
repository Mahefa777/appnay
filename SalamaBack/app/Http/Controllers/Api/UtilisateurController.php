<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Utilisateur;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UtilisateurController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Utilisateur::query();

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('nom', 'like', "%{$search}%")
                      ->orWhere('prenom', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            }

            if ($request->filled('role')) {
                $query->where('role', $request->role);
            }

            if ($request->filled('actif')) {
                $query->where('actif', $request->boolean('actif'));
            }

            $perPage = min((int) $request->get('per_page', 15), 100);
            $utilisateurs = $query->orderBy('created_at', 'desc')->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $utilisateurs->items(),
                'pagination' => [
                    'current_page' => $utilisateurs->currentPage(),
                    'last_page' => $utilisateurs->lastPage(),
                    'per_page' => $utilisateurs->perPage(),
                    'total' => $utilisateurs->total(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'nom' => 'required|string|max:255',
                'prenom' => 'required|string|max:255',
                'email' => 'required|email|unique:utilisateurs,email',
                'mot_de_passe' => 'required|string|min:8|confirmed',
                'role' => 'required|in:admin,medecin,infirmier,secretaire,laborantin',
                'actif' => 'boolean',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            $utilisateur = Utilisateur::create([
                'nom' => $request->nom,
                'prenom' => $request->prenom,
                'email' => $request->email,
                'mot_de_passe_hash' => Hash::make($request->mot_de_passe),
                'role' => $request->role,
                'actif' => $request->boolean('actif', true),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Utilisateur créé avec succès',
                'data' => $utilisateur
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $utilisateur = Utilisateur::findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $utilisateur
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Utilisateur non trouvé'], 404);
        }
    }

    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $utilisateur = Utilisateur::findOrFail($id);

            $validator = Validator::make($request->all(), [
                'nom' => 'sometimes|string|max:255',
                'prenom' => 'sometimes|string|max:255',
                'email' => 'sometimes|email|unique:utilisateurs,email,' . $id,
                'role' => 'sometimes|in:admin,medecin,infirmier,secretaire,laborantin',
                'actif' => 'sometimes|boolean',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            $data = $request->only(['nom', 'prenom', 'email', 'role', 'actif']);
            $utilisateur->update($data);

            return response()->json([
                'success' => true,
                'message' => 'Utilisateur mis à jour avec succès',
                'data' => $utilisateur->fresh()
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $utilisateur = Utilisateur::findOrFail($id);

            if ($utilisateur->id === auth()->id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous ne pouvez pas supprimer votre propre compte'
                ], 403);
            }

            $utilisateur->delete();

            return response()->json([
                'success' => true,
                'message' => 'Utilisateur supprimé avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function updateRole(Request $request, int $id): JsonResponse
    {
        try {
            $utilisateur = Utilisateur::findOrFail($id);

            $validator = Validator::make($request->all(), [
                'role' => 'required|in:admin,medecin,infirmier,secretaire,laborantin',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            $utilisateur->update(['role' => $request->role]);

            return response()->json([
                'success' => true,
                'message' => 'Rôle mis à jour avec succès',
                'data' => $utilisateur->fresh()
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function toggleActif(int $id): JsonResponse
    {
        try {
            $utilisateur = Utilisateur::findOrFail($id);

            if ($utilisateur->id === auth()->id()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous ne pouvez pas désactiver votre propre compte'
                ], 403);
            }

            $utilisateur->update(['actif' => !$utilisateur->actif]);

            return response()->json([
                'success' => true,
                'message' => $utilisateur->actif ? 'Utilisateur activé' : 'Utilisateur désactivé',
                'data' => $utilisateur->fresh()
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function resetPassword(Request $request, int $id): JsonResponse
    {
        try {
            $utilisateur = Utilisateur::findOrFail($id);

            $validator = Validator::make($request->all(), [
                'mot_de_passe' => 'required|string|min:8|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            $utilisateur->update([
                'mot_de_passe_hash' => Hash::make($request->mot_de_passe)
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Mot de passe réinitialisé avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
