<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use App\Models\Etablissement;
use App\Models\ModuleAccess;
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
        // ── 1. Identifier l'établissement ────────────────────────────────
        $etablissement = $this->resolveEtablissement($request);

        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Non authentifié',
                'code'    => 'UNAUTHENTICATED',
            ], 401);
        }

        // ── 2. Récupérer l'abonnement actif en priorité, sinon le plus récent ───────
        $subscription = $etablissement->activeSubscription()
            ->with('plan.moduleAccesses')
            ->first();

        if (!$subscription) {
            $subscription = $etablissement->subscriptions()
                ->with('plan.moduleAccesses')
                ->latest('created_at')
                ->first();
        }

        // ── 3. Aucun abonnement → modules toujours disponibles seulement ─
        if (!$subscription) {
            if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
                return $next($request);
            }
            return $this->moduleNotIncluded($moduleKey, 'Aucun abonnement actif.');
        }

        // ── 4. Abonnement actif ou en trial ─────────────────────────────
        if ($subscription->isActive()) {
            // Les modules toujours disponibles passent sans vérification plan
            if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
                return $next($request);
            }
            // Vérifier dans les module_accesses du plan
            if ($subscription->plan && $subscription->hasModule($moduleKey)) {
                return $next($request);
            }
            return $this->moduleNotIncluded($moduleKey);
        }

        // ── 5. Abonnement expiré / annulé ───────────────────────────────
        $expiryDate = $subscription->ends_at ?? $subscription->cancelled_at;

        if ($expiryDate) {
            $daysSinceExpiry = (int) $expiryDate->diffInDays(Carbon::now());
            $graceDaysLeft   = max(0, self::getGraceDays() - $daysSinceExpiry);

            if ($graceDaysLeft > 0) {
                // Période de grâce : modules toujours disponibles seulement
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

            // Au-delà de la période de grâce → déconnexion forcée
            return response()->json([
                'success'      => false,
                'message'      => 'Votre abonnement est expiré. Veuillez vous réabonner pour continuer.',
                'code'         => 'SUBSCRIPTION_EXPIRED',
                'force_logout' => true,
            ], 403);
        }

        // Statut inconnu sans date → laisser passer les modules toujours disponibles
        if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
            return $next($request);
        }

        return $this->moduleNotIncluded($moduleKey);
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private function resolveEtablissement(Request $request): ?Etablissement
    {
        // ── 1. Jeton d'établissement (X-Etablissement-Token ou Bearer) ──
        $token = $request->header('X-Etablissement-Token') ?? $request->bearerToken();
        if ($token) {
            // Toutes les bases ne possèdent pas `api_token` : l'interroger sans
            //Exists renvoyait une erreur SQL (500) au lieu d'un simple 401.
            $query = Etablissement::where('token_permanent', $token);
            if (Schema::hasColumn('etablissements', 'api_token')) {
                $query->orWhere('api_token', $token);
            }
            $etab = $query->first();
            if ($etab) return $etab;
        }

        // ── 2. Personnel authentifié ──
        $user = auth()->user() ?? $request->user();
        if ($user) {
            if ($user instanceof Etablissement) return $user;
            if (!empty($user->etablissement_id)) {
                return Etablissement::find($user->etablissement_id);
            }
        }

        // ── 3. En-tête X-Etablissement-Id : NE SUFFIT PAS à s'authentifier ──
        // Il ne sert qu'à vérifier la cohérence avec le jeton (contrôle
        // effectué par AuthenticateEtablissement). Accepter l'en-tête seul
        // permettrait de lire les données de n'importe quel établissement sans
        // aucun mot de passe.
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