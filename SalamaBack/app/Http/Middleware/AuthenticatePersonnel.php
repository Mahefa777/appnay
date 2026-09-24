<?php
namespace App\Http\Middleware;

use Closure;
use App\Models\Personnel;
use App\Models\User;
use App\Models\Utilisateur;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;

class AuthenticatePersonnel
{
    public function handle(Request $request, Closure $next)
    {
        $token = null;
        if ($request->bearerToken()) {
            $token = $request->bearerToken();
        } elseif ($request->header('X-Personnel-Token')) {
            $token = $request->header('X-Personnel-Token');
        }

        if (!$token) {
            return response()->json(['success' => false, 'message' => 'Token manquant'], 401);
        }

        // 1. Vérifier si c'est un token Sanctum d'un utilisateur (User ou SuperAdmin)
        $accessToken = PersonalAccessToken::findToken($token);
        if ($accessToken) {
            $user = $accessToken->tokenable;
            if ($user && ($user->is_active ?? $user->actif ?? true)) {
                auth()->setUser($user);
                $request->setUserResolver(function () use ($user) { return $user; });
                return $next($request);
            }
        }

        // 2. Vérifier si c'est un token de personnel
        $personnel = Personnel::with('etablissement')->where('api_token', $token)->first();
        if ($personnel) {
            if (!$personnel->is_active) {
                return response()->json([
                    'success' => false,
                    'code'    => 'ACCOUNT_DISABLED',
                    'message' => 'Votre compte a été désactivé par un administrateur'
                ], 403);
            }

            if ($personnel->api_token_expires_at && $personnel->api_token_expires_at->isPast()) {
                return response()->json([
                    'success' => false,
                    'code'    => 'TOKEN_EXPIRED',
                    'message' => 'Session expirée'
                ], 401);
            }

            // Vérifier si l'établissement est actif
            if ($personnel->etablissement && !$personnel->etablissement->is_active) {
                return response()->json([
                    'success' => false,
                    'code'    => 'ETABLISSEMENT_DISABLED',
                    'message' => 'L\'établissement a été désactivé par un administrateur'
                ], 403);
            }

            // Renouvellement glissant si expiration dans moins de 15 jours
            if ($personnel->api_token_expires_at && $personnel->api_token_expires_at->diffInDays(now()) < 15) {
                $personnel->api_token_expires_at = now()->addDays(30);
                $personnel->save();
            }

            auth()->setUser($personnel);
            $request->setUserResolver(function () use ($personnel) { return $personnel; });
            return $next($request);
        }

        // 3. Fallback JWT (Utilisateur)
        try {
            if (class_exists(\PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth::class)) {
                $jwtUser = \PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth::setToken($token)->authenticate();
                if ($jwtUser && ($jwtUser->is_active ?? $jwtUser->actif ?? true)) {
                    auth()->setUser($jwtUser);
                    $request->setUserResolver(function () use ($jwtUser) { return $jwtUser; });
                    return $next($request);
                }
            }
        } catch (\Exception $e) {
            // Ignorer si ce n'est pas un token JWT
        }

        return response()->json(['success' => false, 'message' => 'Token invalide ou expiré'], 401);
    }
}

