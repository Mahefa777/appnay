<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Etablissement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class EtablissementAuthController extends Controller
{
    /**
     * `$request->validate()` lève une ValidationException, qui EST une
     * Exception : le catch ci-dessous la capturait et la transformait en 500.
     * On la traite à part pour renvoyer un 422 correct (contrat d'API).
     */
    private function validationResponse(ValidationException $e): \Illuminate\Http\JsonResponse
    {
        return response()->json([
            'success' => false,
            'message' => collect($e->errors())->flatten()->first() ?? 'Données invalides',
            'errors'  => $e->errors(),
        ], 422);
    }

    public function login(Request $request)
    {
        try {
            $request->validate([
                'email'    => 'required|email',
                'password' => 'required|string',
            ]);

            $etablissement = Etablissement::where('email', $request->email)->first();

            if (!$etablissement) {
                return response()->json(['success' => false, 'message' => 'Email introuvable'], 401);
            }

            if (!Hash::check($request->password, $etablissement->password)) {
                return response()->json(['success' => false, 'message' => 'Mot de passe incorrect'], 401);
            }

            if (!$etablissement->is_active) {
                return response()->json(['success' => false, 'message' => 'Accès désactivé'], 403);
            }

            if ($etablissement->isSubscriptionExpired()) {
                $expiryDate = $etablissement->getSubscriptionExpiryDate();
                $formattedExpiry = $expiryDate ? $expiryDate->format('d/m/Y') : 'inconnue';
                $support = \App\Models\SuperadminSetting::getSettings();

                return response()->json([
                    'success'              => false,
                    'code'                 => 'SUBSCRIPTION_EXPIRED',
                    'message'              => "L'abonnement de votre établissement \"{$etablissement->nom}\" est terminé depuis le {$formattedExpiry}. L'accès à la plateforme est suspendu. Veuillez contacter le support pour régulariser ou réactiver votre abonnement.",
                    'subscription_expired' => true,
                    'etablissement'        => [
                        'id'  => $etablissement->id,
                        'nom' => $etablissement->nom,
                    ],
                    'ends_at'              => $expiryDate ? $expiryDate->toDateString() : null,
                    'support'              => [
                        'email'     => $support->email_support ?? 'support@salama.mg',
                        'telephone' => $support->telephone_support ?? '+261 34 00 000 00',
                        'whatsapp'  => $support->whatsapp_number ?? '+261 34 00 000 00',
                    ],
                ], 403);
            }

            // Générer token simple sans Sanctum
            if (!$etablissement->token_permanent) {
                $token = bin2hex(random_bytes(40));
                $etablissement->update([
                    'token_permanent' => $token,
                    'premier_acces'   => true,
                ]);
            } else {
                $token = $etablissement->token_permanent;
                if (!$etablissement->premier_acces) {
                    $etablissement->update(['premier_acces' => true]);
                }
            }

            $subscription = $etablissement->getResolvedActiveSubscription();

            return response()->json([
                'success'       => true,
                'token'         => $token,
                'etablissement' => [
                    'id'    => $etablissement->id,
                    'nom'   => $etablissement->nom,
                    'email' => $etablissement->email,
                    'adresse' => $etablissement->adresse,
                    'telephone' => $etablissement->telephone,
                    'ville' => $etablissement->ville,
                    'logo' => $etablissement->logo,
                ],
                'subscription' => $subscription ? [
                    'id' => $subscription->id,
                    'status' => $subscription->status,
                    'plan' => $subscription->plan?->display_name,
                    'plan_id' => $subscription->subscription_plan_id,
                    'is_trial' => $subscription->isTrial(),
                    'trial_days_left' => $subscription->getDaysLeftOnTrial(),
                    'ends_at' => $subscription->ends_at?->toDateString(),
                    'trial_ends_at' => $subscription->trial_ends_at?->toDateString(),
                    'enabled_modules' => $subscription->plan?->getEnabledModules() ?? [],
                ] : null,
            ]);

        } catch (ValidationException $e) {
            return $this->validationResponse($e);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()  // Affiche l'erreur exacte
            ], 500);
        }
    }

    public function verifyToken(Request $request)
    {
        $token = $request->header('X-Etablissement-Token')
            ?? $request->bearerToken();

        if (!$token) {
            return response()->json(['success' => false, 'message' => 'Token manquant'], 401);
        }

        // Essayer de trouver l'établissement par le token
        $etablissement = Etablissement::where('token_permanent', $token)
            ->first();

        // Si l'établissement n'est pas trouvé par le token, essayer par l'ID du header
        if (!$etablissement) {
            $etablissementId = $request->header('X-Etablissement-Id');
            if ($etablissementId) {
                $etablissement = Etablissement::where('id', $etablissementId)->first();
                // Si l'établissement est trouvé mais que le token ne correspond pas, c'est une révocation
                if ($etablissement && $etablissement->token_permanent !== $token) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Votre établissement a été modifié par un administrateur. Veuillez vous reconnecter.',
                        'code' => 'FORCED_LOGOUT'
                    ], 403);
                }
            }
        }

        // Si toujours pas trouvé, vérifier si c'est parce que le token a été révoqué
        if (!$etablissement) {
            // Vérifier si l'établissement existe avec un autre token (token révoqué)
            $etablissementId = $request->header('X-Etablissement-Id');
            if ($etablissementId) {
                $etablissement = Etablissement::where('id', $etablissementId)->first();
                if ($etablissement) {
                    // L'établissement existe mais le token ne correspond plus = révocation
                    return response()->json([
                        'success' => false,
                        'message' => 'Votre établissement a été modifié par un administrateur. Veuillez vous reconnecter.',
                        'code' => 'FORCED_LOGOUT'
                    ], 403);
                }
            }
            return response()->json(['success' => false, 'message' => 'Token invalide'], 401);
        }

        if (!$etablissement->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Votre établissement a été désactivé par un administrateur.',
                'code' => 'FORCED_LOGOUT'
            ], 403);
        }

        $subscription = $etablissement->activeSubscription;

        return response()->json([
            'success'       => true,
            'etablissement' => [
                'id'    => $etablissement->id,
                'nom'   => $etablissement->nom,
                'email' => $etablissement->email,
                'adresse' => $etablissement->adresse,
                'telephone' => $etablissement->telephone,
                'ville' => $etablissement->ville,
                'logo' => $etablissement->logo,
            ],
            'subscription' => $subscription ? [
                'id' => $subscription->id,
                'status' => $subscription->status,
                'plan' => $subscription->plan?->display_name,
                'plan_id' => $subscription->subscription_plan_id,
                'is_trial' => $subscription->isTrial(),
                'trial_days_left' => $subscription->getDaysLeftOnTrial(),
                'ends_at' => $subscription->ends_at?->toDateString(),
                'trial_ends_at' => $subscription->trial_ends_at?->toDateString(),
                'enabled_modules' => $subscription->plan?->getEnabledModules() ?? [],
            ] : null,
        ]);
    }

    public function create(Request $request)
    {
        try {
            // Simplification de l'Onboarding : suppression intégrale de l'exigence de code d'invitation ou clé secrète
            $request->validate([
                'nom'        => 'required|string|max:150',
                'email'      => 'required|email|unique:etablissements,email',
                'password'   => 'required|string|min:6|confirmed',
                'telephone'  => 'nullable|string|max:50',
                'adresse'    => 'nullable|string|max:255',
                'ville'      => 'nullable|string|max:100',
                'admin_nom'  => 'nullable|string|max:100',
                'admin_prenom'=> 'nullable|string|max:100',
            ]);

            $settings = \App\Models\SuperadminSetting::getSettings();
            if (!$settings->allow_etablissement_registration) {
                return response()->json([
                    'success' => false,
                    'message' => "Les inscriptions de nouveaux établissements sont temporairement suspendues. Veuillez contacter le support technique."
                ], 403);
            }

            return \Illuminate\Support\Facades\DB::transaction(function () use ($request, $settings) {
                $tokenPermanent = bin2hex(random_bytes(40));

                // 1. Création de l'établissement
                $etablissement = Etablissement::create([
                    'nom'            => trim($request->nom),
                    'email'          => strtolower(trim($request->email)),
                    'password'       => bcrypt($request->password),
                    'telephone'      => $request->telephone,
                    'adresse'        => $request->adresse,
                    'ville'          => $request->ville,
                    'is_active'      => true,
                    'premier_acces'  => false,
                    'token_permanent'=> $tokenPermanent,
                ]);

                // 2. Attribution automatique d'un abonnement d'essai (Trial) pour onboarding direct sans blocage
                $defaultPlan = \App\Models\SubscriptionPlan::where('is_active', true)->orderBy('price_monthly', 'asc')->first();
                if ($defaultPlan) {
                    $trialDays = $settings->duree_essai_jours ?: ($defaultPlan->trial_days ?: 14);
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

                // 3. Création automatique du compte gérant / administrateur pour connexion immédiate
                $adminNom = strtoupper(trim($request->input('admin_nom') ?: 'ADMIN'));
                $adminPrenom = ucfirst(strtolower(trim($request->input('admin_prenom') ?: 'Principal')));
                
                $admin = \App\Models\Personnel::create([
                    'etablissement_id' => $etablissement->id,
                    'nom'              => $adminNom,
                    'prenom'           => $adminPrenom,
                    'email'            => strtolower(trim($request->email)),
                    'poste'            => \App\Support\Roles::ADMIN,
                    'password'         => bcrypt($request->password),
                    'is_active'        => true,
                ]);

                return response()->json([
                    'success'       => true,
                    'message'       => "Votre établissement '{$etablissement->nom}' a été créé avec succès ! Vous pouvez vous connecter dès maintenant.",
                    'etablissement' => [
                        'id'    => $etablissement->id,
                        'nom'   => $etablissement->nom,
                        'email' => $etablissement->email,
                    ],
                    'admin' => [
                        'id'    => $admin->id,
                        'email' => $admin->email,
                        'nom_complet' => $admin->nom_complet,
                    ],
                    'trial_days'    => $settings->duree_essai_jours ?: 14,
                ], 201);
            });
        } catch (ValidationException $e) {
            return $this->validationResponse($e);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
}