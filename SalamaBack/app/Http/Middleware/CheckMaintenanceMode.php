<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\SuperadminSetting;
use App\Models\User;
use App\Models\Personnel;
use Symfony\Component\HttpFoundation\Response;

class CheckMaintenanceMode
{
    /**
     * Intercepte les requêtes en mode maintenance pour la plateforme globale.
     * Les superadministrateurs et les routes de gestion superadmin restent toujours accessibles.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // 1. Routes toujours exemptées (SuperAdmin, Info plateforme, CSRF, Health check)
        if (
            $request->is('api/superadmin/*') ||
            $request->is('api/superadmin*') ||
            $request->is('api/admin/settings*') ||
            $request->is('api/platform/info') ||
            $request->is('api/ping') ||
            $request->is('sanctum/csrf-cookie') ||
            $request->is('up')
        ) {
            return $next($request);
        }

        try {
            $settings = SuperadminSetting::getSettings();

            if ($settings->mode_maintenance) {
                // 2. Vérifier si l'utilisateur connecté est un SuperAdmin
                $user = $request->user() ?? auth()->user();
                if ($user) {
                    if ($user instanceof User && in_array($user->role, ['superadmin', 'admin'], true)) {
                        return $next($request);
                    }
                    if ($user instanceof \App\Models\Utilisateur && in_array($user->role, ['superadmin', 'admin'], true)) {
                        return $next($request);
                    }
                    if ($user instanceof Personnel && $user->poste === 'superadmin') {
                        return $next($request);
                    }
                }

                // 3. Bloquer toutes les autres requêtes avec statut 503 Service Unavailable
                return response()->json([
                    'success'     => false,
                    'maintenance' => true,
                    'message'     => $settings->message_maintenance ?: 'La plateforme Salama est actuellement en maintenance pour mise à jour. Nous revenons très vite.',
                    'support'     => [
                        'email'     => $settings->email_support,
                        'telephone' => $settings->telephone_support,
                        'whatsapp'  => $settings->whatsapp_number,
                    ],
                ], 503);
            }
        } catch (\Throwable $e) {
            // Silencieux si la table ou base de données n'est pas accessible
        }

        return $next($request);
    }
}
