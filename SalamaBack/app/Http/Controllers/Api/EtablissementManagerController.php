<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Etablissement;
use App\Models\Personnel;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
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
            $query = Etablissement::with(['subscription.plan']);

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

            if ($request->filled('subscription_status')) {
                $query->where('subscription_status', $request->subscription_status);
            }

            if ($request->filled('plan')) {
                $query->whereHas('subscription', function ($q) use ($request) {
                    $q->where('subscription_plan_id', $request->plan);
                });
            }

            if ($request->filled('date_debut') && $request->filled('date_fin')) {
                $query->whereBetween('created_at', [
                    Carbon::parse($request->date_debut)->startOfDay(),
                    Carbon::parse($request->date_fin)->endOfDay(),
                ]);
            }

            $perPage = (int) ($request->per_page ?? 20);
            $etablissements = $query->orderBy('created_at', 'desc')->paginate($perPage)->through(function ($e) {
                $personnelCount = Personnel::where('etablissement_id', $e->id)->count();
                $patientCount   = DB::table('patients')->where('etablissement_id', $e->id)->count();
                $plan = $e->subscription?->plan;
                return [
                    'id'                  => $e->id,
                    'nom'                 => $e->nom,
                    'email'               => $e->email,
                    'telephone'           => $e->telephone,
                    'adresse'             => $e->adresse,
                    'ville'               => $e->ville,
                    'is_active'           => (bool) $e->is_active,
                    'subscription_status' => $e->subscription_status,
                    'plan'                => $plan?->display_name ?? ($plan?->name ?? 'Aucun'),
                    'plan_id'             => $plan?->id ?? null,
                    'personnel_count'     => $personnelCount,
                    'patient_count'       => $patientCount,
                    'created_at'          => $e->created_at?->format('d/m/Y'),
                ];
            });

            return response()->json([
                'success' => true,
                'data'    => $etablissements->items(),
                'total'   => $etablissements->total(),
                'current_page' => $etablissements->currentPage(),
                'last_page'    => $etablissements->lastPage(),
                'per_page'     => $etablissements->perPage(),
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

    // ── Supprimer un établissement (SUPPRESSION DÉFINITIVE) ──────────────
    // ⚠ Suppression physique : l'établissement ET toutes ses données
    //   (personnel, patients, abonnements…) sont définitivement perdus.
    //   Pour un archivage réversible, utiliser toggleActive à la place.
    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            $etablissement = Etablissement::findOrFail($id);

            // ── Garde-fou : confirmation explicite côté Super Admin ──
            // Les tables personnel/patients n'ont PAS de FK vers etablissements,
            // donc une suppression les laisserait orphelines : on les nettoie.
            if (! $request->boolean('confirm')) {
                $personnelCount = Personnel::where('etablissement_id', $id)->count();

                return response()->json([
                    'success'  => false,
                    'confirme' => false,
                    'message'  => "Confirmez la suppression de \"{$etablissement->nom}\". Cette action est irréversible.",
                    'impact'   => [
                        'etablissement' => $etablissement->nom,
                        'personnel'     => $personnelCount,
                    ],
                ], 428);
            }

            $personnelIds = Personnel::where('etablissement_id', $id)->pluck('id');
            $patientCount = DB::table('patients')->where('etablissement_id', $id)->count();

            DB::transaction(function () use ($etablissement, $id, $personnelIds, $patientCount) {
                // 1. Anonymiser le personnel avant suppression (RGPD) :
                //    on conserve une trace de l'appartenance sans garder
                //    les données identifiantes ni l'accès.
                Personnel::where('etablissement_id', $id)->update([
                    'email'     => null,
                    'password'  => null,
                    'api_token' => null,
                ]);

                // 2. Supprimer les patients rattachés.
                //    ⚠ `patients` n'a PAS de FK vers `etablissements` : sans ce
                //    nettoyage explicite ils resteraient orphelins et
                //    continueraient d'apparaître dans les listes globales.
                DB::table('patients')->where('etablissement_id', $id)->delete();

                // 3. Neutraliser l'établissement avant suppression (perte d'accès immédiate)
                $etablissement->update([
                    'is_active'       => false,
                    'token_permanent' => null,
                    'premier_acces'   => false,
                ]);

                // 3. Suppression physique de l'établissement.
                //    Les FK en CASCADE nettoient automatiquement :
                //    subscriptions, stock_movements, analyses_registre,
                //    billing_items, care_sessions, purchase_orders, etc.
                $etablissement->subscriptions()->delete();
                $etablissement->forceDelete();
            });

            return response()->json([
                'success' => true,
                'message' => "Établissement \"{$etablissement->nom}\" supprimé définitivement.",
                'supprime' => [
                    'etablissement' => $etablissement->nom,
                    'personnel'     => count($personnelIds),
                    'patients'      => $patientCount,
                ],
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Établissement non trouvé'], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression : ' . $e->getMessage(),
            ], 500);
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
