<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Personnel;
use App\Models\Etablissement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use App\Models\SuperadminSetting;
use Illuminate\Validation\ValidationException;
use App\Support\Roles;

class PersonnelAuthController extends Controller
{
    public function register(Request $request)
    {
        $existingCount = \App\Models\Personnel::where('etablissement_id', $request->etablissement_id)->count();

        // Le rôle « admin » (gérant) est réservé : il est créé par un super admin,
        // jamais via l'inscription publique.
        $allowedPostes = Roles::values();

        $request->validate([
            'etablissement_id' => 'required|exists:etablissements,id',
            'nom'              => 'required|string|max:100',
            'prenom'           => 'required|string|max:100',
            'poste'            => 'required|in:' . implode(',', $allowedPostes),
            'password'         => (SuperadminSetting::getSettings()->force_strong_passwords)
                ? 'required|string|min:8|regex:/[a-z]/|regex:/[A-Z]/|regex:/[0-9]/|regex:/[@$!%*#?&_\-\.]/|confirmed'
                : 'required|string|min:6|confirmed',
        ]);

        try {
            $etablissement = Etablissement::where('id', $request->etablissement_id)
                ->where('is_active', true)->first();

            if (!$etablissement) {
                return response()->json([
                    'success' => false,
                    'message' => 'Établissement invalide ou inactif'
                ], 403);
            }

            $subscription = $etablissement->activeSubscription;
            if ($subscription) {
                $staffLimit = $subscription->getLimit('max_staff');
                if ($staffLimit !== null && $staffLimit > 0) {
                    $currentStaff = \App\Models\Personnel::where('etablissement_id', $request->etablissement_id)->count();
                    if ($currentStaff >= $staffLimit) {
                        return response()->json([
                            'success' => false,
                            'message' => "Limite du personnel atteinte ($currentStaff/$staffLimit). Veuillez mettre à niveau votre abonnement.",
                            'code' => 'STAFF_LIMIT_EXCEEDED',
                            'limit_type' => 'staff',
                            'limit_name' => 'membres du personnel',
                            'current_usage' => $currentStaff,
                            'limit' => $staffLimit,
                            'upgrade_required' => true,
                        ], 403);
                    }
                }
            }

            $personnel = Personnel::create([
                'etablissement_id' => $request->etablissement_id,
                'nom'              => strtoupper(trim($request->nom)),
                'prenom'           => ucfirst(strtolower(trim($request->prenom))),
                'poste'            => $request->poste,
                'password'         => bcrypt($request->password),
                'is_active'        => true,
            ]);

            if ($subscription) {
                $subscription->incrementUsage('staff');
            }

            return response()->json([
                'success'   => true,
                'message'   => 'Inscription réussie. Vous pouvez maintenant vous connecter.',
                'personnel' => [
                    'id'         => $personnel->id,
                    'nom_complet'=> $personnel->nom_complet,
                    'poste'      => $personnel->poste,
                ]
            ], 201);

        } catch (\Exception $e) {
            \Log::error('Personnel register error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'inscription'
            ], 500);
        }
    }

    public function login(Request $request)
    {
        $request->validate([
            'identifiant'      => 'sometimes|string',
            'nom_complet'      => 'sometimes|string',
            'email'            => 'sometimes|string',
            'etablissement_id' => 'nullable|integer',
            'password'         => 'required|string',
        ]);

        try {
            $input = trim($request->input('identifiant') ?? $request->input('nom_complet') ?? $request->input('email') ?? '');
            if (empty($input)) {
                return response()->json([
                    'success' => false,
                    'message' => 'L\'identifiant ou email est obligatoire',
                ], 422);
            }

            $inputClean = strtolower($input);
            $etabId = $request->input('etablissement_id') ? (int) $request->input('etablissement_id') : null;

            // Recherche des candidats correspondant à l'identifiant (email, nom, prénom, nom complet)
            $query = Personnel::withoutGlobalScope('etablissement')->with(['etablissement.subscriptions.plan'])
                ->where('is_active', true)
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where(function($q) use ($inputClean) {
                    $q->whereRaw('LOWER(email) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(nom) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(prenom) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(CONCAT(prenom, " ", nom)) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(CONCAT(nom, " ", prenom)) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(CONCAT(prenom, nom)) = ?', [str_replace(' ', '', $inputClean)])
                      ->orWhereRaw('LOWER(CONCAT(nom, prenom)) = ?', [str_replace(' ', '', $inputClean)]);

                    if (str_contains($inputClean, ' ')) {
                        $words = array_values(array_filter(explode(' ', $inputClean)));
                        if (count($words) >= 2) {
                            $firstWord = $words[0];
                            $remainingWords = implode(' ', array_slice($words, 1));
                            $lastWord = end($words);
                            $firstWords = implode(' ', array_slice($words, 0, -1));

                            $q->orWhere(function($sub) use ($firstWord, $remainingWords) {
                                $sub->whereRaw('LOWER(prenom) = ?', [$firstWord])
                                    ->whereRaw('LOWER(nom) = ?', [$remainingWords]);
                            })->orWhere(function($sub) use ($firstWord, $remainingWords) {
                                $sub->whereRaw('LOWER(nom) = ?', [$firstWord])
                                    ->whereRaw('LOWER(prenom) = ?', [$remainingWords]);
                            })->orWhere(function($sub) use ($firstWords, $lastWord) {
                                $sub->whereRaw('LOWER(prenom) = ?', [$firstWords])
                                    ->whereRaw('LOWER(nom) = ?', [$lastWord]);
                            })->orWhere(function($sub) use ($firstWords, $lastWord) {
                                $sub->whereRaw('LOWER(nom) = ?', [$firstWords])
                                    ->whereRaw('LOWER(prenom) = ?', [$lastWord]);
                            });
                        }
                    }
                });

            $candidates = $query->get();

            if ($candidates->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Identifiant ou mot de passe incorrect'
                ], 401);
            }

            // Vérification du mot de passe sur les candidats
            $personnel = null;
            foreach ($candidates as $candidate) {
                if (Hash::check($request->password, $candidate->password)) {
                    $personnel = $candidate;
                    break;
                }
            }

            if (!$personnel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Identifiant ou mot de passe incorrect'
                ], 401);
            }

            $etablissement = $personnel->etablissement;
            if (!$etablissement || !$etablissement->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Votre établissement est inactif ou a été désactivé par un administrateur'
                ], 403);
            }

            // Vérification expiration abonnement
            if ($etablissement->isSubscriptionExpired()) {
                $settings = \App\Models\SuperadminSetting::getSettings();
                $latestSub = $etablissement->subscriptions()->latest('created_at')->first();
                $expiryDate = $latestSub ? $latestSub->getEffectiveEndDate() : null;

                return response()->json([
                    'success'              => false,
                    'code'                 => 'SUBSCRIPTION_EXPIRED',
                    'subscription_expired' => true,
                    'message'              => 'L\'abonnement de l\'établissement "' . $etablissement->nom . '" a expiré' .
                        ($expiryDate ? ' le ' . $expiryDate->format('d/m/Y') : '') . '. Veuillez contacter le support pour renouveler votre abonnement.',
                    'support' => [
                        'email'     => $settings['support_email']     ?? config('app.support_email', 'support@salama.mg'),
                        'telephone' => $settings['support_telephone']  ?? null,
                        'whatsapp'  => $settings['support_whatsapp']   ?? null,
                    ],
                    'etablissement' => [
                        'id'  => $etablissement->id,
                        'nom' => $etablissement->nom,
                    ],
                    'ends_at' => $expiryDate ? $expiryDate->toDateString() : null,
                ], 403);
            }

            // Assurer la présence d'un token permanent pour l'établissement
            if (!$etablissement->token_permanent) {
                $etablissementToken = bin2hex(random_bytes(40));
                $etablissement->update([
                    'token_permanent' => $etablissementToken,
                    'premier_acces'   => true,
                ]);
            } else {
                $etablissementToken = $etablissement->token_permanent;
            }

            // Générer le token de session personnel (30 jours)
            $token = bin2hex(random_bytes(40));
            $personnel->api_token = $token;
            $personnel->api_token_expires_at = now()->addDays(30);
            $personnel->save();

            $subscription = $etablissement->activeSubscription;

            return response()->json([
                'success'   => true,
                'token'     => $token,
                'expires_at'=> $personnel->api_token_expires_at->toISOString(),
                'personnel' => [
                    'id'               => $personnel->id,
                    'nom'              => $personnel->nom,
                    'prenom'           => $personnel->prenom,
                    'nom_complet'      => $personnel->nom_complet,
                    'email'            => $personnel->email,
                    'poste'            => $personnel->poste,
                    'poste_libelle'    => $personnel->poste_libelle,
                    'etablissement_id' => $personnel->etablissement_id,
                ],
                'etablissement' => [
                    'id'              => $etablissement->id,
                    'nom'             => $etablissement->nom,
                    'email'           => $etablissement->email,
                    'adresse'         => $etablissement->adresse,
                    'telephone'       => $etablissement->telephone,
                    'ville'           => $etablissement->ville,
                    'logo'            => $etablissement->logo,
                    'token'           => $etablissementToken,
                    'token_permanent' => $etablissementToken,
                ],
                'subscription' => $subscription ? [
                    'id'              => $subscription->id,
                    'status'          => $subscription->status,
                    'plan'            => $subscription->plan?->display_name,
                    'plan_id'         => $subscription->subscription_plan_id,
                    'is_trial'        => $subscription->isTrial(),
                    'trial_days_left' => $subscription->getDaysLeftOnTrial(),
                    'ends_at'         => $subscription->ends_at?->toDateString(),
                    'trial_ends_at'   => $subscription->trial_ends_at?->toDateString(),
                    'enabled_modules' => $subscription->plan?->getEnabledModules() ?? [],
                ] : null,
                'message' => 'Connexion réussie'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            \Log::error('Personnel login error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la connexion'
            ], 500);
        }
    }

    /**
     * Vérifie et restaure la session du personnel connecté.
     * Le backend est la source de vérité : vérifie le token, l'état actif de l'utilisateur
     * et l'état actif de son établissement.
     */
    public function me(Request $request)
    {
        $token = $request->bearerToken() ?? $request->header('X-Personnel-Token');
        if (!$token) {
            return response()->json([
                'success' => false,
                'code'    => 'TOKEN_MISSING',
                'message' => 'Token de session manquant'
            ], 401);
        }

        $personnel = Personnel::withoutGlobalScope('etablissement')->with('etablissement')->where('api_token', $token)->first();
        if (!$personnel) {
            return response()->json([
                'success' => false,
                'code'    => 'TOKEN_INVALID',
                'message' => 'Session invalide ou expirée'
            ], 401);
        }

        if (!$personnel->is_active) {
            return response()->json([
                'success' => false,
                'code'    => 'ACCOUNT_DISABLED',
                'message' => 'Votre compte personnel a été désactivé par un administrateur'
            ], 403);
        }

        if ($personnel->api_token_expires_at && $personnel->api_token_expires_at->isPast()) {
            return response()->json([
                'success' => false,
                'code'    => 'TOKEN_EXPIRED',
                'message' => 'Votre session a expiré. Veuillez vous reconnecter.'
            ], 401);
        }

        $etablissement = $personnel->etablissement;
        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'code'    => 'ETABLISSEMENT_NOT_FOUND',
                'message' => 'Établissement associé introuvable'
            ], 403);
        }

        if (!$etablissement->is_active) {
            return response()->json([
                'success' => false,
                'code'    => 'ETABLISSEMENT_DISABLED',
                'message' => 'Votre établissement a été désactivé par un administrateur.'
            ], 403);
        }

        // Vérification de cohérence avec l'ID d'établissement demandé (s'il y en a un)
        $requestedEtabId = $request->header('X-Etablissement-Id');
        if ($requestedEtabId && (int)$personnel->etablissement_id !== (int)$requestedEtabId && !in_array($personnel->poste, ['superadmin'])) {
            return response()->json([
                'success' => false,
                'code'    => 'ETABLISSEMENT_MISMATCH',
                'message' => 'Vous n\'appartenez pas à cet établissement'
            ], 403);
        }

        // Renouvellement glissant si expiration dans moins de 15 jours
        if ($personnel->api_token_expires_at && $personnel->api_token_expires_at->diffInDays(now()) < 15) {
            $personnel->api_token_expires_at = now()->addDays(30);
            $personnel->save();
        }

        $subscription = $etablissement->activeSubscription;

        return response()->json([
            'success'   => true,
            'personnel' => [
                'id'               => $personnel->id,
                'nom'              => $personnel->nom,
                'prenom'           => $personnel->prenom,
                'nom_complet'      => $personnel->nom_complet,
                'email'            => $personnel->email,
                'poste'            => $personnel->poste,
                'etablissement_id' => $personnel->etablissement_id,
            ],
            'etablissement' => [
                'id'              => $etablissement->id,
                'nom'             => $etablissement->nom,
                'email'           => $etablissement->email,
                'adresse'         => $etablissement->adresse,
                'telephone'       => $etablissement->telephone,
                'ville'           => $etablissement->ville,
                'logo'            => $etablissement->logo,
                'token'           => $etablissement->token_permanent,
                'token_permanent' => $etablissement->token_permanent,
            ],
            'subscription' => $subscription ? [
                'id'              => $subscription->id,
                'status'          => $subscription->status,
                'plan'            => $subscription->plan?->display_name,
                'plan_id'         => $subscription->subscription_plan_id,
                'is_trial'        => $subscription->isTrial(),
                'trial_days_left' => $subscription->getDaysLeftOnTrial(),
                'ends_at'         => $subscription->ends_at?->toDateString(),
                'enabled_modules' => $subscription->plan?->getEnabledModules() ?? [],
            ] : null,
            'expires_at' => $personnel->api_token_expires_at?->toISOString(),
            'message'    => 'Session vérifiée avec succès'
        ]);
    }

    public function refresh(Request $request)
    {
        $token = $request->bearerToken() ?? $request->header('X-Personnel-Token');
        if (!$token) {
            return response()->json(['success' => false, 'message' => 'Token manquant'], 401);
        }

        $personnel = Personnel::withoutGlobalScope('etablissement')->where('api_token', $token)->first();
        if (!$personnel || !$personnel->is_active) {
            return response()->json(['success' => false, 'message' => 'Token invalide ou compte inactif'], 401);
        }

        $newToken = bin2hex(random_bytes(40));
        $personnel->api_token = $newToken;
        $personnel->api_token_expires_at = now()->addDays(30);
        $personnel->save();

        return response()->json([
            'success'    => true,
            'token'      => $newToken,
            'expires_at' => $personnel->api_token_expires_at->toISOString(),
            'message'    => 'Token rafraîchi avec succès'
        ]);
    }

    public function logout(Request $request)
    {
        $token = $request->bearerToken() ?? $request->header('X-Personnel-Token');
        if ($token) {
            $personnel = Personnel::withoutGlobalScope('etablissement')->where('api_token', $token)->first();
            if ($personnel) {
                $personnel->api_token = null;
                $personnel->api_token_expires_at = null;
                $personnel->save();
            }
        }

        return response()->json(['success' => true, 'message' => 'Déconnecté avec succès']);
    }

    public function index(Request $request)
    {
        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $liste = Personnel::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
            ->where('is_active', true)
            ->get(['id', 'nom', 'prenom', 'poste']);

        return response()->json([
            'success' => true,
            'data'    => $liste,
            'message' => 'Liste du personnel récupérée avec succès'
        ]);
    }
}
