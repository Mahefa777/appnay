<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CheckSubscription
{
    public function handle(Request $request, Closure $next)
    {
        $etablissement = Auth::guard('etablissement')->user();

        if (!$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Non authentifié',
            ], 401);
        }

        $subscription = $etablissement->activeSubscription;

        if (!$subscription) {
            return response()->json([
                'success' => false,
                'message' => 'Aucun abonnement actif. Contactez l\'administrateur.',
                'upgrade_required' => true,
            ], 403);
        }

        if (!$subscription->isActive()) {
            $message = match ($subscription->status) {
                'cancelled' => 'Votre abonnement a été annulé.',
                'expired' => 'Votre abonnement a expiré.',
                'past_due' => 'Paiement en retard. Veuillez régulariser.',
                default => 'Abonnement inactif.',
            };

            return response()->json([
                'success' => false,
                'message' => $message,
                'subscription_status' => $subscription->status,
                'upgrade_required' => true,
            ], 403);
        }

        // Check trial expiration
        if ($subscription->isTrial() && !$subscription->isOnTrial()) {
            return response()->json([
                'success' => false,
                'message' => 'Votre période d\'essai est terminée. Veuillez souscrire un abonnement.',
                'trial_ended' => true,
                'upgrade_required' => true,
            ], 403);
        }

        return $next($request);
    }
}