<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\User;
use App\Models\Personnel;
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

        // Superadmin (table users) : bypass pour les routes de gestion,
        // seul autorisé sur les routes superadmin.
        if ($user instanceof User) {
            return $next($request);
        }

        if ($user instanceof Personnel) {
            if (in_array('superadmin', $roles, true)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès réservé au super administrateur',
                ], 403);
            }

            if (in_array($user->poste, $roles, true)) {
                return $next($request);
            }

            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé pour votre rôle',
                'required_role' => $roles,
                'user_role' => $user->poste,
            ], 403);
        }

        return response()->json([
            'success' => false,
            'message' => 'Accès non autorisé',
        ], 403);
    }
}
