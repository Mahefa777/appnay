<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Personnel;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use App\Support\Roles;

/**
 * Gestion CRUD du personnel par l'administrateur de l'établissement.
 * Chaque admin ne voit et ne gère QUE les membres de son propre établissement.
 */
class PersonnelManagerController extends Controller
{
    /** Retourne l'etablissement_id du personnel connecté */
    private function getEtabId(Request $request): ?int
    {
        $p = auth()->user() ?? $request->user();
        return $p?->etablissement_id ? (int) $p->etablissement_id : null;
    }

    /** Vrai si l'utilisateur connecté peut gérer les comptes admin */
    private function canManageAdmin(Request $request): bool
    {
        $user = auth()->user() ?? $request->user();
        if ($user instanceof \App\Models\User) {
            return true;
        }
        return $user instanceof \App\Models\Personnel && $user->isAdmin();
    }

    private function isAdminAccount(Request $request, \App\Models\Personnel $personnel): bool
    {
        return $personnel->isAdmin() && !$this->canManageAdmin($request);
    }

    // ── Liste paginée ─────────────────────────────────────────────────────
    public function index(Request $request): JsonResponse
    {
        try {
            $etabId = $this->getEtabId($request);
            $query  = Personnel::query()->when($etabId, fn($q) => $q->where('etablissement_id', $etabId));

            if ($request->filled('search')) {
                $s = $request->search;
                $query->where(function ($q) use ($s) {
                    $q->where('nom',    'like', "%{$s}%")
                      ->orWhere('prenom', 'like', "%{$s}%");
                });
            }

            if ($request->filled('poste')) {
                $query->where('poste', $request->poste);
            }

            if ($request->filled('actif')) {
                $query->where('is_active', $request->boolean('actif'));
            }

            $perPage    = min((int) $request->get('per_page', 15), 100);
            $personnels = $query->orderBy('created_at', 'desc')->paginate($perPage);

            return response()->json([
                'success'    => true,
                'data'       => $personnels->items(),
                'pagination' => [
                    'current_page' => $personnels->currentPage(),
                    'last_page'    => $personnels->lastPage(),
                    'per_page'     => $personnels->perPage(),
                    'total'        => $personnels->total(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Créer un membre du personnel ──────────────────────────────────────
    public function store(Request $request): JsonResponse
    {
        $etabId = $this->getEtabId($request);

        if (Roles::normalize($request->input('poste')) === Roles::ADMIN && !$this->canManageAdmin($request)) {
            return response()->json([
                'success' => false,
                'message' => 'Seul un administrateur peut créer un compte administrateur',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'nom'      => 'required|string|max:100',
            'prenom'   => 'required|string|max:100',
            'email'    => 'nullable|email|unique:personnel,email',
            'poste'    => 'required|in:' . Roles::validationRule(),
            'password' => (\App\Models\SuperadminSetting::getSettings()->force_strong_passwords)
                ? 'required|string|min:8|regex:/[a-z]/|regex:/[A-Z]/|regex:/[0-9]/|regex:/[@$!%*#?&_\-\.]/|confirmed'
                : 'required|string|min:6|confirmed',
            'is_active'=> 'boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors(),
            ], 422);
        }

        try {
            $personnel = Personnel::create([
                'etablissement_id' => $etabId,
                'nom'              => strtoupper(trim($request->nom)),
                'prenom'           => ucfirst(strtolower(trim($request->prenom))),
                'email'            => $request->email,
                'poste'            => $request->poste,
                'password'         => bcrypt($request->password),
                'is_active'        => $request->boolean('is_active', true),
                'actif'            => $request->boolean('is_active', true),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Personnel créé avec succès',
                'data'    => $personnel,
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Détail ────────────────────────────────────────────────────────────
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $etabId    = $this->getEtabId($request);
            $personnel = Personnel::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                                  ->findOrFail($id);

            return response()->json(['success' => true, 'data' => $personnel]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Personnel non trouvé'], 404);
        }
    }

    // ── Modifier ──────────────────────────────────────────────────────────
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $etabId    = $this->getEtabId($request);
            $personnel = Personnel::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                                  ->findOrFail($id);

            if ($this->isAdminAccount($request, $personnel)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès réservé à un administrateur',
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                'nom'      => 'sometimes|string|max:100',
                'prenom'   => 'sometimes|string|max:100',
                'email'    => 'sometimes|nullable|email|unique:personnel,email,' . $id,
                'poste'    => 'sometimes|in:' . Roles::validationRule(),
                'is_active'=> 'sometimes|boolean',
                'actif'    => 'sometimes|boolean',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors'  => $validator->errors(),
                ], 422);
            }

            if (Roles::normalize($request->input('poste')) === Roles::ADMIN && !$this->canManageAdmin($request)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Seul un administrateur peut attribuer le rôle administrateur',
                ], 403);
            }

            $data = $request->only(['nom', 'prenom', 'email', 'poste', 'is_active', 'actif']);
            if (isset($data['nom']))    $data['nom']    = strtoupper(trim($data['nom']));
            if (isset($data['prenom'])) $data['prenom'] = ucfirst(strtolower(trim($data['prenom'])));

            // Synchroniser actif/is_active
            if (isset($data['is_active'])) $data['actif']    = $data['is_active'];
            if (isset($data['actif']))      $data['is_active'] = $data['actif'];

            $personnel->update($data);

            return response()->json([
                'success' => true,
                'message' => 'Personnel mis à jour',
                'data'    => $personnel->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Supprimer ─────────────────────────────────────────────────────────
    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            $etabId    = $this->getEtabId($request);
            $personnel = Personnel::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                                  ->findOrFail($id);

            if ($this->isAdminAccount($request, $personnel)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès réservé à un administrateur',
                ], 403);
            }

            // Empêcher l'auto-suppression
            if ($personnel->id === ($request->user()?->id)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous ne pouvez pas supprimer votre propre compte',
                ], 403);
            }

            $personnel->delete();

            $subscription = \App\Models\Etablissement::find($etabId)?->activeSubscription;
            if ($subscription) {
                $subscription->decrementUsage('staff');
            }

            return response()->json(['success' => true, 'message' => 'Personnel supprimé avec succès']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Activer / Désactiver ──────────────────────────────────────────────
    public function toggleActif(Request $request, int $id): JsonResponse
    {
        try {
            $etabId    = $this->getEtabId($request);
            $personnel = Personnel::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                                  ->findOrFail($id);

            if ($this->isAdminAccount($request, $personnel)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès réservé à un administrateur',
                ], 403);
            }

            if ($personnel->id === ($request->user()?->id)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vous ne pouvez pas désactiver votre propre compte',
                ], 403);
            }

            $newState = !$personnel->is_active;
            $personnel->update(['is_active' => $newState, 'actif' => $newState]);

            return response()->json([
                'success' => true,
                'message' => $newState ? 'Personnel activé' : 'Personnel désactivé',
                'data'    => $personnel->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── Réinitialiser mot de passe ────────────────────────────────────────
    public function resetPassword(Request $request, int $id): JsonResponse
    {
        try {
            $etabId    = $this->getEtabId($request);
            $personnel = Personnel::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                                  ->findOrFail($id);

            if ($this->isAdminAccount($request, $personnel)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès réservé à un administrateur',
                ], 403);
            }

            $validator = Validator::make($request->all(), [
                'mot_de_passe'              => (\App\Models\SuperadminSetting::getSettings()->force_strong_passwords)
                    ? 'required|string|min:8|regex:/[a-z]/|regex:/[A-Z]/|regex:/[0-9]/|regex:/[@$!%*#?&_\-\.]/|confirmed'
                    : 'required|string|min:6|confirmed',
                'mot_de_passe_confirmation' => 'required',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Le mot de passe doit contenir au moins 6 caractères',
                    'errors'  => $validator->errors(),
                ], 422);
            }

            $personnel->update([
                'password' => bcrypt($request->mot_de_passe),
                'api_token' => null,
                'api_token_expires_at' => null,
            ]);

            return response()->json(['success' => true, 'message' => 'Mot de passe réinitialisé avec succès']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
