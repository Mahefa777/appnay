<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use App\Models\Etablissement;
use App\Models\ModuleAccess;
use App\Models\Personnel;
use Carbon\Carbon;

class CheckModuleAccess
{
    /**
     * Nombre de jours de grâce par défaut après expiration de l'abonnement.
     * Pendant cette période, seuls les modules "toujours disponibles" sont accessibles.
     * La valeur effective est overridée par le réglage superadmin `alerte_expiration_jours`.
     */
    const DEFAULT_GRACE_DAYS = 3;

    /**
     * Durée de grâce effective (en jours), lue depuis les paramètres globaux.
     */
    public static function getGraceDays(): int
    {
        try {
            $settings = \App\Models\SuperadminSetting::getSettings();
            $value = $settings->alerte_expiration_jours ?? self::DEFAULT_GRACE_DAYS;

            return (int) max(1, $value);
        } catch (\Throwable $e) {
            return self::DEFAULT_GRACE_DAYS;
        }
    }

    public function handle(Request $request, Closure $next, string $moduleKey, ...$params)
    {
        // ── 1. Identifier l'établissement ────────────────────────────
        $etablissement = $this->resolveEtablissement($request);

        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Non authentifié',
                'code'    => 'UNAUTHENTICATED',
            ], 401);
        }

        // ── 2. Récupérer l'abonnement actif résolu ───────────────────
        $subscription = $etablissement->getResolvedActiveSubscription();

        // ── 3. Aucun abonnement actif → gestion période de grâce ou expiration
        if (!$subscription) {
            $latestSubscription = $etablissement->getResolvedLatestSubscription();

            if (!$latestSubscription) {
                if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
                    return $next($request);
                }
                return $this->moduleNotIncluded($moduleKey, 'Aucun abonnement actif.');
            }

            // Gestion de la période de grâce
            $expiryDate = $latestSubscription->getEffectiveEndDate() ?? $latestSubscription->ends_at ?? $latestSubscription->cancelled_at;
            if ($expiryDate) {
                $daysSinceExpiry = (int) $expiryDate->diffInDays(Carbon::now());
                $graceDaysLeft   = max(0, self::getGraceDays() - $daysSinceExpiry);

                if ($graceDaysLeft > 0) {
                    if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
                        return $next($request);
                    }
                    return response()->json([
                        'success'                => false,
                        'message'                => "Abonnement expiré. Période de grâce : {$graceDaysLeft} jour(s) restant(s).",
                        'code'                   => 'SUBSCRIPTION_GRACE_PERIOD',
                        'grace_period_days_left' => $graceDaysLeft,
                        'upgrade_required'       => true,
                    ], 403);
                }

                return response()->json([
                    'success'      => false,
                    'message'      => 'Votre abonnement est expiré. Veuillez vous réabonner pour continuer.',
                    'code'         => 'SUBSCRIPTION_EXPIRED',
                    'force_logout' => true,
                ], 403);
            }

            if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
                return $next($request);
            }
            return $this->moduleNotIncluded($moduleKey);
        }

        // ── 4. Abonnement actif (actif ou essai valide) ──────────────
        // Modules toujours disponibles
        if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
            return $next($request);
        }

        // Vérifier dans les module_accesses du plan
        if ($subscription->plan && $subscription->hasModule($moduleKey)) {
            return $next($request);
        }

        return $this->moduleNotIncluded($moduleKey);
    }

    // ── Helpers ──────────────────────────────────────────────────

    private function resolveEtablissement(Request $request): ?Etablissement
    {
        $token = $request->header('X-Personnel-Token')
            ?? $request->header('X-Etablissement-Token')
            ?? $request->bearerToken();

        if ($token) {
            // 1. Jeton personnel
            $personnel = Personnel::where('api_token', $token)
                ->where('is_active', true)
                ->first();

            if ($personnel && $personnel->etablissement_id) {
                $etab = Etablissement::where('id', $personnel->etablissement_id)
                    ->where('is_active', true)
                    ->first();
                if ($etab) {
                    auth()->setUser($personnel);
                    return $etab;
                }
            }

            // 2. Jeton établissement permanent
            $query = Etablissement::where('token_permanent', $token);
            if (Schema::hasColumn('etablissements', 'api_token')) {
                $query->orWhere('api_token', $token);
            }
            $etab = $query->where('is_active', true)->first();
            if ($etab) return $etab;

            // 3. Jeton Sanctum
            if (class_exists(\Laravel\Sanctum\PersonalAccessToken::class)) {
                $accessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
                if ($accessToken && $accessToken->tokenable) {
                    $user = $accessToken->tokenable;
                    if ($user instanceof Etablissement) return $user;
                    if (!empty($user->etablissement_id)) {
                        return Etablissement::where('id', $user->etablissement_id)->where('is_active', true)->first();
                    }
                }
            }
        }

        // 4. Utilisateur authentifié via context Laravel
        $user = auth()->user() ?? $request->user();
        if ($user) {
            if ($user instanceof Etablissement) return $user;
            if (!empty($user->etablissement_id)) {
                return Etablissement::where('id', $user->etablissement_id)->where('is_active', true)->first();
            }
        }

        // 5. Header X-Etablissement-Id de secours si présent
        $headerId = $request->header('X-Etablissement-Id');
        if ($headerId) {
            return Etablissement::where('id', $headerId)->where('is_active', true)->first();
        }

        return null;
    }

    private function moduleNotIncluded(string $moduleKey, ?string $message = null): \Illuminate\Http\JsonResponse
    {
        $defs    = ModuleAccess::getModuleDefinitions();
        $modName = $defs[$moduleKey]['name'] ?? $moduleKey;

        return response()->json([
            'success'          => false,
            'message'          => $message ?? "Le module « {$modName} » n'est pas inclus dans votre abonnement.",
            'code'             => 'MODULE_NOT_INCLUDED',
            'module_key'       => $moduleKey,
            'upgrade_required' => true,
        ], 403);
    }
}
