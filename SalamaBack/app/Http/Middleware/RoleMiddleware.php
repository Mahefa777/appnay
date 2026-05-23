<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @param  string  $role
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next, string $role): Response
    {
        try {
            $user = JWTAuth::user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }

            // Vérifier si l'utilisateur a le rôle requis
            if ($role === 'admin' && !$user->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès réservé aux administrateurs'
                ], 403);
            }

            if ($role === 'medecin' && !$user->isMedecin() && !$user->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès réservé aux médecins'
                ], 403);
            }

            // Vérifier si le rôle de l'utilisateur correspond
            if ($user->role !== $role && !$user->isAdmin()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Accès non autorisé pour ce rôle',
                    'required_role' => $role,
                    'user_role' => $user->role
                ], 403);
            }

            return $next($request);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la vérification du rôle',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
