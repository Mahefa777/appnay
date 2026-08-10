<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Etablissement;
use App\Models\Personnel;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

/**
 * Gestion CRUD des établissements (Super Admin uniquement).
 */
class EtablissementManagerController extends Controller
{
    // ── Méthode générique — révoquer token ─────────────────────────────────
    private function revoquerToken(Etablissement $etablissement): void
    {
        $etablissement->update(['token_permanent' => null]);
    }
    // ── Liste tous les établissements ─────────────────────────────────────
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Etablissement::query();

            if ($request->filled('search')) {
                $s = $request->search;
                $query->where(function ($q) use ($s) {
                    $q->where('nom', 'like', "%{$s}%")
                      ->orWhere('email', 'like', "%{$s}%")
                      ->orWhere('ville', 'like', "%{$s}%");
                });
            }

            if ($request->filled('is_active')) {
                $query->where('is_active', $request->boolean('is_active'));
            }

            $etablissements = $query->orderBy('created_at', 'desc')->get()->map(function ($e) {
                $personnelCount = Personnel::where('etablissement_id', $e->id)->count();
                return [
                    'id'          => $e->id,
                    'nom'         => $e->nom,
                    'email'       => $e->email,
                    'telephone'   => $e->telephone,
                    'adresse'     => $e->adresse,
                    'ville'       => $e->ville,
                    'is_active'   => (bool) $e->is_active,
                    'personnel_count' => $personnelCount,
                    'created_at'  => $e->created_at?->format('d/m/Y'),
                ];
            });

            return response()->json([
                'success' => true,
                'data'    => $etablissements,
                'total'   => $etablissements->count(),
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Détail d'un établissement ─────────────────────────────────────────
    public function show(int $id): JsonResponse
    {
        try {
            $e = Etablissement::findOrFail($id);
            $personnelCount = Personnel::where('etablissement_id', $id)->count();

            return response()->json([
                'success' => true,
                'data'    => [
                    'id'              => $e->id,
                    'nom'             => $e->nom,
                    'email'           => $e->email,
                    'telephone'       => $e->telephone,
                    'adresse'         => $e->adresse,
                    'ville'           => $e->ville,
                    'is_active'       => (bool) $e->is_active,
                    'personnel_count' => $personnelCount,
                    'created_at'      => $e->created_at?->format('d/m/Y'),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Établissement non trouvé'], 404);
        }
    }

    // ── Créer un établissement ────────────────────────────────────────────
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'nom'       => 'required|string|max:150',
            'email'     => 'nullable|email|unique:etablissements,email',
            'password'  => 'required|string|min:6|confirmed',
            'telephone' => 'nullable|string|max:50',
            'adresse'   => 'nullable|string|max:255',
            'ville'     => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors(),
            ], 422);
        }

        try {
            $etablissement = Etablissement::create([
                'nom'             => trim($request->nom),
                'email'           => $request->email ? strtolower(trim($request->email)) : null,
                'password'        => bcrypt($request->password),
                'telephone'       => $request->telephone,
                'adresse'         => $request->adresse,
                'ville'           => $request->ville,
                'is_active'       => true,
                'premier_acces'   => false,
                'token_permanent' => null,
            ]);

            return response()->json([
                'success' => true,
                'message' => "Établissement '{$etablissement->nom}' créé avec succès",
                'data'    => ['id' => $etablissement->id, 'nom' => $etablissement->nom],
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Modifier un établissement ─────────────────────────────────────────
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $etablissement = Etablissement::findOrFail($id);

            $validator = Validator::make($request->all(), [
                'nom'       => 'sometimes|string|max:150',
                'email'     => 'sometimes|nullable|email|unique:etablissements,email,' . $id,
                'telephone' => 'sometimes|nullable|string|max:50',
                'adresse'   => 'sometimes|nullable|string|max:255',
                'ville'     => 'sometimes|nullable|string|max:100',
                'is_active' => 'sometimes|boolean',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors'  => $validator->errors(),
                ], 422);
            }

            $etablissement->update($request->only([
                'nom', 'email', 'telephone', 'adresse', 'ville', 'is_active',
            ]));

            return response()->json([
                'success' => true,
                'message' => 'Établissement mis à jour avec succès',
                'data'    => ['id' => $etablissement->id, 'nom' => $etablissement->nom],
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Activer / Désactiver ──────────────────────────────────────────────
    public function toggleActive(int $id): JsonResponse
    {
        try {
            $etablissement = Etablissement::findOrFail($id);
            $newState = !$etablissement->is_active;

            $etablissement->update([
                'is_active'       => $newState,
                'token_permanent' => null, // ✅ forcer reconnexion
            ]);

            return response()->json([
                'success'      => true,
                'message'      => $newState ? 'Établissement activé' : 'Établissement désactivé',
                'is_active'    => $newState,
                'token_revoked'=> true, // ← signaler au frontend
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Réinitialiser le mot de passe ─────────────────────────────────────
    public function resetPassword(Request $request, int $id): JsonResponse
    {
        try {
            $etablissement = Etablissement::findOrFail($id);

            $request->validate([
                'password' => 'required|string|min:6',
            ]);

            // ✅ Révoquer token établissement pour forcer reconnexion
            $etablissement->update([
                'password'        => bcrypt($request->password),
                'token_permanent' => null, // ← forcer reconnexion de l'établissement
            ]);

            // ✅ NE PAS toucher au token super admin
            return response()->json([
                'success' => true,
                'message' => 'Mot de passe réinitialisé. L\'établissement devra se reconnecter.',
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Statistiques globales du Super Admin ──────────────────────────────
    public function globalStats(): JsonResponse
    {
        try {
            $totalEtab    = Etablissement::count();
            $activeEtab   = Etablissement::where('is_active', true)->count();
            $totalPersonnel = Personnel::count();

            return response()->json([
                'success' => true,
                'data'    => [
                    'etablissements'        => $totalEtab,
                    'etablissements_actifs' => $activeEtab,
                    'personnel'             => $totalPersonnel,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
