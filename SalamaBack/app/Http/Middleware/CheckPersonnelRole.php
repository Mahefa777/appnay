<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\User;
use App\Models\Personnel;
use App\Support\Roles;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPersonnelRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user() ?? auth()->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Non authentifié',
            ], 401);
        }

        // Superadmin (table users / User) : bypass pour toutes les routes
        if ($user instanceof User) {
            if (in_array($user->role, ['superadmin', 'admin'], true)) {
                return $next($request);
            }
        }

        // Utilisateur model
        if ($user instanceof \App\Models\Utilisateur) {
            if (in_array($user->role, ['superadmin', 'admin'], true)) {
                return $next($request);
            }
        }

        if ($user instanceof Personnel) {
            if ($user->poste === 'superadmin') {
                return $next($request);
            }

            if (in_array('superadmin', $roles, true)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès réservé au super administrateur',
                ], 403);
            }

            // Comparaison normalisée : les anciennes valeurs de poste
            // (gerant, responsable, docteur, infirmiere...) sont acceptées.
            $poste = Roles::normalize($user->poste);

            if ($poste !== null && in_array($poste, $roles, true)) {
                return $next($request);
            }

            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé pour votre rôle',
            ], 403);
        }

        return response()->json([
            'success' => false,
            'message' => 'Accès non autorisé',
        ], 403);
    }
}
