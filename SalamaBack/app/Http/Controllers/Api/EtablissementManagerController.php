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

            // Recherche globale
            if ($request->filled('search')) {
                $s = trim($request->search);
                $query->where(function ($q) use ($s) {
                    $q->where('nom', 'like', "%{$s}%")
                      ->orWhere('email', 'like', "%{$s}%")
                      ->orWhere('telephone', 'like', "%{$s}%")
                      ->orWhere('adresse', 'like', "%{$s}%")
                      ->orWhere('ville', 'like', "%{$s}%");
                });
            }

            // Filtre statut actif / inactif
            if ($request->has('is_active') && $request->is_active !== '' && $request->is_active !== null) {
                $isActive = filter_var($request->is_active, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
                if ($isActive !== null) {
                    $query->where('is_active', $isActive);
                }
            }

            // Filtre statut d'abonnement
            if ($request->filled('subscription_status')) {
                $status = $request->subscription_status;
                if ($status === 'none' || $status === 'sans_abonnement') {
                    $query->where(function ($q) {
                        $q->whereNull('subscription_status')
                          ->orWhere('subscription_status', 'none')
                          ->orWhereNull('current_subscription_id');
                    });
                } else {
                    $query->where(function ($q) use ($status) {
                        $q->where('subscription_status', $status)
                          ->orWhereHas('subscription', function ($subQ) use ($status) {
                              $subQ->where('status', $status);
                          });
                    });
                }
            }

            // Filtre par plan d'abonnement
            if ($request->filled('plan')) {
                $plan = $request->plan;
                if ($plan === 'none' || $plan === 'sans_plan') {
                    $query->where(function ($q) {
                        $q->whereNull('current_subscription_id')
                          ->orWhereDoesntHave('subscription');
                    });
                } else {
                    $query->whereHas('subscription', function ($q) use ($plan) {
                        $q->where('subscription_plan_id', $plan);
                    });
                }
            }

            // Filtre par ville
            if ($request->filled('ville')) {
                $query->where('ville', $request->ville);
            }

            // Filtres par date de création (début / fin indépendants)
            if ($request->filled('date_debut')) {
                $query->where('created_at', '>=', Carbon::parse($request->date_debut)->startOfDay());
            }
            if ($request->filled('date_fin')) {
                $query->where('created_at', '<=', Carbon::parse($request->date_fin)->endOfDay());
            }

            // Tri personnalisé
            $sortBy = $request->input('sort_by', 'created_at');
            $sortOrder = strtolower($request->input('sort_order', 'desc')) === 'asc' ? 'asc' : 'desc';

            if (in_array($sortBy, ['nom', 'email', 'ville', 'created_at', 'subscription_status', 'is_active'])) {
                $query->orderBy($sortBy, $sortOrder);
            } else {
                $query->orderBy('created_at', 'desc');
            }

            // Liste distincte des villes disponibles pour le filtre frontend
            $villes = Etablissement::whereNotNull('ville')
                ->where('ville', '!=', '')
                ->distinct()
                ->orderBy('ville', 'asc')
                ->pluck('ville');

            // Statistiques rapides pour les onglets de filtrage
            $counts = [
                'total'           => Etablissement::count(),
                'actifs'          => Etablissement::where('is_active', true)->count(),
                'inactifs'        => Etablissement::where('is_active', false)->count(),
                'avec_abonnement' => Etablissement::whereNotNull('current_subscription_id')->where('subscription_status', '!=', 'none')->count(),
                'sans_abonnement' => Etablissement::where(function ($q) {
                    $q->whereNull('current_subscription_id')
                      ->orWhereNull('subscription_status')
                      ->orWhere('subscription_status', 'none');
                })->count(),
            ];

            $perPage = min((int) ($request->per_page ?? 10), 10);
            if ($perPage < 1) $perPage = 10;
            $etablissements = $query->paginate($perPage)->through(function ($e) {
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
                'success'      => true,
                'data'         => $etablissements->items(),
                'total'        => $etablissements->total(),
                'current_page' => $etablissements->currentPage(),
                'last_page'    => $etablissements->lastPage(),
                'per_page'     => $etablissements->perPage(),
                'villes'       => $villes,
                'counts'       => $counts,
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

    // ── Créer un établissement et son administrateur ─────────────────────
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'nom'            => 'required|string|max:150',
            'email'          => 'nullable|email',
            'telephone'      => 'nullable|string|max:50',
            'adresse'        => 'nullable|string|max:255',
            'ville'          => 'nullable|string|max:100',
            // Informations du compte administrateur
            'admin_nom'      => 'nullable|string|max:100',
            'admin_prenom'   => 'nullable|string|max:100',
            'admin_email'    => 'nullable|email',
            'password'       => 'nullable|string|min:6',
            'admin_password' => 'nullable|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $password = $request->input('admin_password') ?? $request->input('password');
        if (!$password || strlen($password) < 6) {
            return response()->json([
                'success' => false,
                'message' => 'Le mot de passe de l\'administrateur est requis (min. 6 caractères)',
                'errors'  => ['password' => ['Le mot de passe doit contenir au moins 6 caractères']],
            ], 422);
        }

        $adminEmail = $request->input('admin_email') ?? $request->input('email');
        if (empty($adminEmail)) {
            return response()->json([
                'success' => false,
                'message' => 'L\'identifiant ou email de connexion de l\'administrateur est obligatoire',
                'errors'  => ['admin_email' => ['L\'email ou identifiant admin est obligatoire']],
            ], 422);
        }

        // Vérifier si un personnel existe déjà avec cet email
        if (Personnel::where('email', strtolower(trim($adminEmail)))->exists()) {
            return response()->json([
                'success' => false,
                'message' => "Un compte utilisateur avec l'email '{$adminEmail}' existe déjà.",
                'errors'  => ['admin_email' => ['Cet email est déjà utilisé']],
            ], 422);
        }

        try {
            return DB::transaction(function () use ($request, $password, $adminEmail) {
                $tokenPermanent = bin2hex(random_bytes(40));

                // 1. Création de l'établissement
                $etablissement = Etablissement::create([
                    'nom'             => trim($request->nom),
                    'email'           => $request->email ? strtolower(trim($request->email)) : strtolower(trim($adminEmail)),
                    'password'        => bcrypt($password),
                    'telephone'       => $request->telephone,
                    'adresse'         => $request->adresse,
                    'ville'           => $request->ville,
                    'is_active'       => true,
                    'premier_acces'   => true,
                    'token_permanent' => $tokenPermanent,
                ]);

                // 2. Création de l'abonnement initial (Essai) si un plan est configuré
                $defaultPlan = \App\Models\SubscriptionPlan::where('is_active', true)->orderBy('price_monthly', 'asc')->first();
                if ($defaultPlan) {
                    $globalSettings = \App\Models\SuperadminSetting::getSettings();
                    $trialDays = $globalSettings->duree_essai_jours ?: ($defaultPlan->trial_days ?: 14);
                    $sub = \App\Models\Subscription::create([
                        'etablissement_id'     => $etablissement->id,
                        'subscription_plan_id' => $defaultPlan->id,
                        'status'               => 'trial',
                        'billing_cycle'        => 'monthly',
                        'starts_at'            => now(),
                        'trial_ends_at'        => now()->addDays($trialDays),
                        'ends_at'              => now()->addDays($trialDays),
                    ]);
                    $etablissement->update(['current_subscription_id' => $sub->id]);
                }

                // 3. Création du compte administrateur initial de l'établissement
                $adminNom = strtoupper(trim($request->input('admin_nom') ?: 'ADMIN'));
                $adminPrenom = ucfirst(strtolower(trim($request->input('admin_prenom') ?: 'Principal')));

                $admin = Personnel::create([
                    'etablissement_id' => $etablissement->id,
                    'nom'              => $adminNom,
                    'prenom'           => $adminPrenom,
                    'email'            => strtolower(trim($adminEmail)),
                    'poste'            => \App\Support\Roles::ADMIN,
                    'password'         => bcrypt($password),
                    'is_active'        => true,
                ]);

                return response()->json([
                    'success' => true,
                    'message' => "Établissement '{$etablissement->nom}' et compte admin créés avec succès",
                    'data'    => [
                        'id'          => $etablissement->id,
                        'nom'         => $etablissement->nom,
                        'email'       => $etablissement->email,
                        'admin'       => [
                            'id'          => $admin->id,
                            'nom_complet' => $admin->nom_complet,
                            'email'       => $admin->email,
                            'poste'       => $admin->poste,
                        ],
                    ],
                ], 201);
            });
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
    public function destroy(Request $request, int|string $id): JsonResponse
    {
        $id = (int) $id;
        if ($id < 1) {
            return response()->json(['success' => false, 'message' => 'Identifiant établissement invalide'], 422);
        }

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
                    'password'  => bcrypt(bin2hex(random_bytes(32))),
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
