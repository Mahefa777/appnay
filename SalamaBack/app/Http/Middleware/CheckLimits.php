<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CheckLimits
{
    public function handle(Request $request, Closure $next, string $limitType)
    {
        $etablissement = null;
        $user = Auth::user();

        // Cas 1: Utilisateur authentifié (Personnel ou User)
        if ($user) {
            // Les superadmins contournent les limites
            if ($user instanceof User) {
                return $next($request);
            }

            $etablissement = $user->etablissement ?? null;
        }

        // Cas 2: Authentification par établissement (X-Etablissement-Id ou X-Etablissement-Token)
        if (!$etablissement) {
            $etablissementId = $request->header('X-Etablissement-Id');
            $token = $request->header('X-Etablissement-Token') ?? $request->bearerToken();

            if ($etablissementId) {
                $etablissement = \App\Models\Etablissement::where('id', $etablissementId)
                    ->where('is_active', true)
                    ->first();
            } elseif ($token) {
                $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
                    ->where('is_active', true)
                    ->first();
            }
        }

        if (!$etablissement || !$etablissement->activeSubscription) {
            return $next($request);
        }

        $subscription = $etablissement->activeSubscription;
        $limitKey = match ($limitType) {
            'storage' => 'max_storage_mb',
            default => 'max_' . $limitType,
        };
        $limit = $subscription->getLimit($limitKey);

        if ($limit === null || $limit <= 0) {
            return $next($request);
        }

        $currentUsage = $this->getCurrentUsage($subscription, $limitType);

        if ($currentUsage >= $limit) {
            $limitName = $this->getLimitDisplayName($limitType);

            return response()->json([
                'success' => false,
                'message' => "Limite de $limitName atteinte ($currentUsage/$limit). Veuillez mettre à niveau votre plan.",
                'code' => 'LIMIT_EXCEEDED',
                'limit_type' => $limitType,
                'limit_name' => $limitName,
                'current_usage' => $currentUsage,
                'limit' => $limit,
                'upgrade_required' => true,
            ], 403);
        }

        $request->attributes->set('limit_usage', [
            'type' => $limitType,
            'current' => $currentUsage,
            'limit' => $limit,
            'remaining' => $limit - $currentUsage,
        ]);

        return $next($request);
    }

    private function getCurrentUsage(\App\Models\Subscription $subscription, string $limitType): int
    {
        return match ($limitType) {
            'patients' => \App\Models\Patient::where('etablissement_id', $subscription->etablissement_id)->count(),
            'staff' => \App\Models\Personnel::where('etablissement_id', $subscription->etablissement_id)->count(),
            'storage' => \App\Models\SubscriptionUsage::getCurrentUsage($subscription, 'storage_mb'),
            default => 0,
        };
    }

    private function getLimitDisplayName(string $limitType): string
    {
        return match ($limitType) {
            'patients' => 'patients',
            'staff' => 'membres du personnel',
            'storage' => 'espace de stockage',
            default => $limitType,
        };
    }
}