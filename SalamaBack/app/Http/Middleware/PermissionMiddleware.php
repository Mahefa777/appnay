<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Symfony\Component\HttpFoundation\Response;

class PermissionMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @param  string  $permission
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        try {
            $user = JWTAuth::user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }

            // Les administrateurs ont toutes les permissions
            if ($user->isAdmin()) {
                return $next($request);
            }

            // Obtenir les permissions de l'utilisateur
            $userPermissions = $user->getJWTCustomClaims()['permissions'] ?? [];

            // Vérifier si l'utilisateur a la permission requise
            if ($this->hasPermission($userPermissions, $permission)) {
                return $next($request);
            }

            return response()->json([
                'success' => false,
                'message' => 'Permission non accordée',
                'required_permission' => $permission,
                'user_permissions' => $userPermissions,
                'user_role' => $user->role
            ], 403);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la vérification des permissions',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Vérifier si l'utilisateur a la permission requise
     *
     * @param  array  $userPermissions
     * @param  string  $requiredPermission
     * @return bool
     */
    private function hasPermission(array $userPermissions, string $requiredPermission): bool
    {
        // Vérifier si l'utilisateur a toutes les permissions (*)
        if (in_array('*', $userPermissions)) {
            return true;
        }

        // Vérifier la permission exacte
        if (in_array($requiredPermission, $userPermissions)) {
            return true;
        }

        // Vérifier les permissions génériques (ex: patients.* pour patients.create)
        $parts = explode('.', $requiredPermission);
        if (count($parts) >= 2) {
            $genericPermission = $parts[0] . '.*';
            if (in_array($genericPermission, $userPermissions)) {
                return true;
            }
        }

        return false;
    }
}
