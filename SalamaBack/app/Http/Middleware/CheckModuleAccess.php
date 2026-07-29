<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CheckModuleAccess
{
    public function handle(Request $request, Closure $next, string $moduleKey, ...$params)
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Non authentifié',
                'code' => 'UNAUTHENTICATED',
            ], 401);
        }

        // Personnel belongs to an etablissement
        $etablissement = $user->etablissement ?? null;

        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Aucun établissement associé',
                'code' => 'NO_ETABLISSEMENT',
            ], 403);
        }

        $subscription = $etablissement->activeSubscription;

        if (!$subscription) {
            return response()->json([
                'success' => false,
                'message' => 'Aucun abonnement actif. Contactez l\'administrateur.',
                'code' => 'NO_SUBSCRIPTION',
                'upgrade_required' => true,
            ], 403);
        }

        if (!$subscription->isActive()) {
            return response()->json([
                'success' => false,
                'message' => 'Abonnement inactif',
                'code' => 'SUBSCRIPTION_INACTIVE',
                'upgrade_required' => true,
            ], 403);
        }

        if (!$subscription->hasModule($moduleKey)) {
            $moduleDef = \App\Models\ModuleAccess::getModuleDefinitions()[$moduleKey] ?? [
                'name' => $moduleKey,
                'description' => ''
            ];

            return response()->json([
                'success' => false,
                'message' => "Module '{$moduleDef['name']}' non inclus dans votre plan {$subscription->plan->display_name}. Contactez l'administrateur pour passer au plan Premium.",
                'code' => 'MODULE_NOT_INCLUDED',
                'module_key' => $moduleKey,
                'module_name' => $moduleDef['name'],
                'current_plan' => $subscription->plan->display_name,
                'upgrade_required' => true,
            ], 403);
        }

        return $next($request);
    }
}