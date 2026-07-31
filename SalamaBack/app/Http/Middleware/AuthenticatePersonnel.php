<?php
namespace App\Http\Middleware;

use Closure;
use App\Models\Personnel;
use App\Models\User;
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

        $personnel = Personnel::where('api_token', $token)->where('is_active', true)->first();
        if ($personnel) {
            if ($personnel->api_token_expires_at && $personnel->api_token_expires_at->isPast()) {
                return response()->json(['success' => false, 'message' => 'Token expiré'], 401);
            }

            auth()->setUser($personnel);
            $request->setUserResolver(function () use ($personnel) { return $personnel; });
            return $next($request);
        }

        // Fallback : vérifier si c'est un token Sanctum d'un superadmin
        $accessToken = PersonalAccessToken::findToken($token);
        if ($accessToken) {
            $user = $accessToken->tokenable;
            if ($user instanceof User && $user->role === 'superadmin' && $user->is_active) {
                auth()->setUser($user);
                $request->setUserResolver(function () use ($user) { return $user; });
                return $next($request);
            }
        }

        return response()->json(['success' => false, 'message' => 'Token invalide ou expiré'], 401);
    }
}
