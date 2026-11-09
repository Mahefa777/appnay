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
     * Nombre de jours de grÃ¢ce par dÃ©faut aprÃ¨s expiration de l'abonnement.
     * Pendant cette pÃ©riode, seuls les modules "toujours disponibles" sont accessibles.
     * La valeur effective est overridÃ©e par le rÃ©glage superadmin `alerte_expiration_jours`.
     */
    const DEFAULT_GRACE_DAYS = 3;

    /**
     * DurÃ©e de grÃ¢ce effective (en jours), lue depuis les paramÃ¨tres globaux.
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
        // â”€â”€ 1. Identifier l'Ã©tablissement â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        $etablissement = $this->resolveEtablissement($request);

        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Non authentifiÃ©',
                'code'    => 'UNAUTHENTICATED',
            ], 401);
        }

        // â”€â”€ 2. RÃ©cupÃ©rer l'abonnement actif en prioritÃ©, sinon le plus rÃ©cent â”€â”€â”€â”€â”€â”€â”€
        $subscription = $etablissement->activeSubscription()
            ->with('plan.moduleAccesses')
            ->first();

        if (!$subscription) {
            $subscription = $etablissement->subscriptions()
                ->with('plan.moduleAccesses')
                ->latest('created_at')
                ->first();
        }

        // â”€â”€ 3. Aucun abonnement â†’ modules toujours disponibles seulement â”€
        if (!$subscription) {
            if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
                return $next($request);
            }
            return $this->moduleNotIncluded($moduleKey, 'Aucun abonnement actif.');
        }

        // â”€â”€ 4. Abonnement actif ou en trial â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        if ($subscription->isActive()) {
            // Les modules toujours disponibles passent sans vÃ©rification plan
            if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
                return $next($request);
            }
            // VÃ©rifier dans les module_accesses du plan
            if ($subscription->plan && $subscription->hasModule($moduleKey)) {
                return $next($request);
            }
            return $this->moduleNotIncluded($moduleKey);
        }

        // â”€â”€ 5. Abonnement expirÃ© / annulÃ© â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        $expiryDate = $subscription->getEffectiveEndDate() ?? $subscription->ends_at ?? $subscription->cancelled_at;

        if ($expiryDate) {
            $daysSinceExpiry = (int) $expiryDate->diffInDays(Carbon::now());
            $graceDaysLeft   = max(0, self::getGraceDays() - $daysSinceExpiry);

            if ($graceDaysLeft > 0) {
                // PÃ©riode de grÃ¢ce : modules toujours disponibles seulement
                if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
                    return $next($request);
                }
                return response()->json([
                    'success'                => false,
                    'message'                => "Abonnement expirÃ©. PÃ©riode de grÃ¢ce : {$graceDaysLeft} jour(s) restant(s).",
                    'code'                   => 'SUBSCRIPTION_GRACE_PERIOD',
                    'grace_period_days_left' => $graceDaysLeft,
                    'upgrade_required'       => true,
                ], 403);
            }

            // Au-delÃ  de la pÃ©riode de grÃ¢ce â†’ dÃ©connexion forcÃ©e
            return response()->json([
                'success'      => false,
                'message'      => 'Votre abonnement est expirÃ©. Veuillez vous rÃ©abonner pour continuer.',
                'code'         => 'SUBSCRIPTION_EXPIRED',
                'force_logout' => true,
            ], 403);
        }

        // Statut inconnu sans date â†’ laisser passer les modules toujours disponibles
        if (in_array($moduleKey, ModuleAccess::getAlwaysAvailableModules())) {
            return $next($request);
        }

        return $this->moduleNotIncluded($moduleKey);
    }

    // â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    private function resolveEtablissement(Request $request): ?Etablissement
    {
        // â”€â”€ 1. Jeton d'Ã©tablissement (X-Etablissement-Token ou Bearer) â”€â”€
        $token = $request->header('X-Etablissement-Token') ?? $request->bearerToken();
        if ($token) {
            // Toutes les bases ne possÃ¨dent pas `api_token` : l'interroger sans
            //Exists renvoyait une erreur SQL (500) au lieu d'un simple 401.
            $query = Etablissement::where('token_permanent', $token);
            if (Schema::hasColumn('etablissements', 'api_token')) {
                $query->orWhere('api_token', $token);
            }
            $etab = $query->first();
            if ($etab) return $etab;
        }

        // â”€â”€ 2. Personnel authentifiÃ© â”€â”€
        $user = auth()->user() ?? $request->user();
        if ($user) {
            if ($user instanceof Etablissement) return $user;
            if (!empty($user->etablissement_id)) {
                return Etablissement::find($user->etablissement_id);
            }
        }

        // â”€â”€ 3. En-tÃªte X-Etablissement-Id : NE SUFFIT PAS Ã  s'authentifier â”€â”€
        // Il ne sert qu'Ã  vÃ©rifier la cohÃ©rence avec le jeton (contrÃ´le
        // effectuÃ© par AuthenticateEtablissement). Accepter l'en-tÃªte seul
        // permettrait de lire les donnÃ©es de n'importe quel Ã©tablissement sans
        // aucun mot de passe.
        return null;
    }

    private function moduleNotIncluded(string $moduleKey, ?string $message = null): \Illuminate\Http\JsonResponse
    {
        $defs    = ModuleAccess::getModuleDefinitions();
        $modName = $defs[$moduleKey]['name'] ?? $moduleKey;

        return response()->json([
            'success'          => false,
            'message'          => $message ?? "Le module Â« {$modName} Â» n'est pas inclus dans votre abonnement.",
            'code'             => 'MODULE_NOT_INCLUDED',
            'module_key'       => $moduleKey,
            'upgrade_required' => true,
        ], 403);
    }
}