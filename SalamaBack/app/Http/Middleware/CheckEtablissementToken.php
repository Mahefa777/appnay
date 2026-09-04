<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckEtablissementToken
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next)
    {
        $token = $request->header('X-Etablissement-Token')
            ?? $request->bearerToken();

        if ($token) {
            $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
                ->where('is_active', true)
                ->first();

            if ($etablissement) {
                $request->merge(['etablissement_id' => $etablissement->id]);
                return $next($request);
            }
        }

        // Fallback 1: check if Personnel or User is already authenticated
        $user = auth()->user() ?? $request->user();
        if ($user) {
            return $next($request);
        }

        // Fallback 2: authenticate personnel token from request headers
        $personnelToken = $request->bearerToken() ?? $request->header('X-Personnel-Token');
        if ($personnelToken) {
            $personnel = \App\Models\Personnel::where('api_token', $personnelToken)
                ->where('is_active', true)
                ->first();
            if ($personnel) {
                if ($personnel->api_token_expires_at && $personnel->api_token_expires_at->isPast()) {
                    return response()->json(['success' => false, 'message' => 'Token expiré'], 401);
                }
                auth()->setUser($personnel);
                $request->setUserResolver(function () use ($personnel) { return $personnel; });
                return $next($request);
            }
        }

        return response()->json(['success' => false, 'message' => 'Token manquant ou invalide'], 401);
    }
}
