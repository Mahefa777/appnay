<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Etablissement;
use App\Models\EtablissementInvitationCode;
use App\Models\Personnel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Carbon\Carbon;

class InvitationCodeController extends Controller
{
    /**
     * Récupère l'ID de l'établissement de l'utilisateur connecté
     */
    private function getEtabId(Request $request): ?int
    {
        $user = auth()->user() ?? $request->user();
        if ($user instanceof Personnel) {
            return $user->etablissement_id ? (int) $user->etablissement_id : null;
        }

        // Si token établissement passé dans le header
        $token = $request->header('X-Etablissement-Token') ?? $request->bearerToken();
        if ($token) {
            $etab = Etablissement::where('token_permanent', $token)->first();
            if ($etab) {
                return (int) $etab->id;
            }
        }

        return null;
    }

    /**
     * Liste des codes d'invitation de l'établissement
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $etabId = $this->getEtabId($request);
            if (!$etabId) {
                return response()->json(['success' => false, 'message' => 'Établissement non identifié'], 403);
            }

            $codes = EtablissementInvitationCode::where('etablissement_id', $etabId)
                ->with(['creator:id,nom,prenom,poste'])
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function ($c) {
                    $isExpired = $c->isExpired();
                    $isMaxReached = $c->hasReachedMaxUsages();
                    $status = 'actif';
                    if (!$c->is_active) {
                        $status = 'inactif';
                    } elseif ($isExpired) {
                        $status = 'expire';
                    } elseif ($isMaxReached) {
                        $status = 'epuise';
                    }

                    return [
                        'id'               => $c->id,
                        'code'             => $c->code,
                        'label'            => $c->label,
                        'expires_at'       => $c->expires_at ? $c->expires_at->toIso8601String() : null,
                        'max_usages'       => $c->max_usages,
                        'usages_count'     => $c->usages_count,
                        'last_used_at'     => $c->last_used_at ? $c->last_used_at->toIso8601String() : null,
                        'is_active'        => $c->is_active,
                        'status'           => $status,
                        'is_valid'         => $c->isValid(),
                        'created_at'       => $c->created_at->toIso8601String(),
                        'created_by'       => $c->creator ? [
                            'id'          => $c->creator->id,
                            'nom_complet' => $c->creator->nom_complet,
                            'poste'       => $c->creator->poste,
                        ] : null,
                    ];
                });

            return response()->json([
                'success' => true,
                'data'    => $codes,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du chargement des codes : ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Génération d'un nouveau code d'invitation
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $etabId = $this->getEtabId($request);
            if (!$etabId) {
                return response()->json(['success' => false, 'message' => 'Établissement non identifié'], 403);
            }

            $request->validate([
                'label'         => 'nullable|string|max:150',
                'duration_days' => 'nullable|integer|min:1|max:3650', // null = permanent
                'max_usages'    => 'nullable|integer|min:1|max:10000', // null = illimité
            ]);

            $expiresAt = null;
            if ($request->filled('duration_days') && (int) $request->duration_days > 0) {
                $expiresAt = Carbon::now()->addDays((int) $request->duration_days);
            }

            $user = auth()->user() ?? $request->user();
            $createdById = ($user instanceof Personnel) ? $user->id : null;

            $codeString = EtablissementInvitationCode::generateUniqueCode('SAL');

            $invitation = EtablissementInvitationCode::create([
                'etablissement_id' => $etabId,
                'created_by'       => $createdById,
                'code'             => $codeString,
                'label'            => $request->label ? trim($request->label) : null,
                'expires_at'       => $expiresAt,
                'max_usages'       => $request->filled('max_usages') ? (int) $request->max_usages : null,
                'usages_count'     => 0,
                'is_active'        => true,
            ]);

            $invitation->load('creator:id,nom,prenom,poste');

            return response()->json([
                'success' => true,
                'message' => 'Code d\'invitation généré avec succès',
                'data'    => [
                    'id'           => $invitation->id,
                    'code'         => $invitation->code,
                    'label'        => $invitation->label,
                    'expires_at'   => $invitation->expires_at ? $invitation->expires_at->toIso8601String() : null,
                    'max_usages'   => $invitation->max_usages,
                    'usages_count' => $invitation->usages_count,
                    'is_active'    => $invitation->is_active,
                    'status'       => 'actif',
                    'is_valid'     => true,
                    'created_at'   => $invitation->created_at->toIso8601String(),
                    'created_by'   => $invitation->creator ? [
                        'id'          => $invitation->creator->id,
                        'nom_complet' => $invitation->creator->nom_complet,
                        'poste'       => $invitation->creator->poste,
                    ] : null,
                ],
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du code : ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Activation / Désactivation d'un code
     */
    public function toggle(Request $request, $id): JsonResponse
    {
        try {
            $etabId = $this->getEtabId($request);
            if (!$etabId) {
                return response()->json(['success' => false, 'message' => 'Établissement non identifié'], 403);
            }

            $invitation = EtablissementInvitationCode::where('id', $id)
                ->where('etablissement_id', $etabId)
                ->first();

            if (!$invitation) {
                return response()->json(['success' => false, 'message' => 'Code d\'invitation introuvable'], 404);
            }

            $invitation->is_active = !$invitation->is_active;
            $invitation->save();

            return response()->json([
                'success' => true,
                'message' => $invitation->is_active ? 'Code activé' : 'Code désactivé',
                'is_active' => $invitation->is_active,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la modification du code : ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Suppression d'un code
     */
    public function destroy(Request $request, $id): JsonResponse
    {
        try {
            $etabId = $this->getEtabId($request);
            if (!$etabId) {
                return response()->json(['success' => false, 'message' => 'Établissement non identifié'], 403);
            }

            $invitation = EtablissementInvitationCode::where('id', $id)
                ->where('etablissement_id', $etabId)
                ->first();

            if (!$invitation) {
                return response()->json(['success' => false, 'message' => 'Code d\'invitation introuvable'], 404);
            }

            $invitation->delete();

            return response()->json([
                'success' => true,
                'message' => 'Code d\'invitation supprimé avec succès',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression : ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Connexion établissement via un code d'invitation (Endpoint public pour nouveau PC)
     */
    public function loginWithCode(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'code' => 'required|string',
            ]);

            $rawCode = trim($request->code);
            $cleanCode = strtoupper(preg_replace('/[^a-zA-Z0-9-]/', '', $rawCode));

            $invitation = EtablissementInvitationCode::where('code', $cleanCode)->first();

            if (!$invitation) {
                return response()->json([
                    'success' => false,
                    'message' => 'Code d\'invitation introuvable ou incorrect.',
                ], 404);
            }

            if (!$invitation->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ce code d\'invitation a été désactivé par l\'administrateur.',
                ], 403);
            }

            if ($invitation->isExpired()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ce code d\'invitation a expiré le ' . ($invitation->expires_at ? $invitation->expires_at->format('d/m/Y H:i') : '') . '.',
                ], 403);
            }

            if ($invitation->hasReachedMaxUsages()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ce code d\'invitation a atteint sa limite maximale d\'utilisations (' . $invitation->max_usages . ').',
                ], 403);
            }

            $etablissement = $invitation->etablissement;
            if (!$etablissement || !$etablissement->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'L\'établissement associé est inactif ou suspendu.',
                ], 403);
            }

            // Générer le token permanent si pas encore existant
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

            // Mettre à jour l'utilisation du code
            $invitation->increment('usages_count');
            $invitation->update(['last_used_at' => Carbon::now()]);

            $subscription = $etablissement->activeSubscription;

            return response()->json([
                'success'       => true,
                'message'       => 'Établissement connecté avec succès',
                'token'         => $token,
                'etablissement' => [
                    'id'        => $etablissement->id,
                    'nom'       => $etablissement->nom,
                    'email'     => $etablissement->email,
                    'adresse'   => $etablissement->adresse,
                    'telephone' => $etablissement->telephone,
                    'ville'     => $etablissement->ville,
                    'logo'      => $etablissement->logo,
                ],
                'invitation'    => [
                    'code'      => $invitation->code,
                    'label'     => $invitation->label,
                ],
                'subscription'  => $subscription ? [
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
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la connexion : ' . $e->getMessage(),
            ], 500);
        }
    }
}
