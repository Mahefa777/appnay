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

        if (!$token) {
            return response()->json(['message' => 'Token manquant'], 401);
        }

        $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
            ->where('is_active', true)
            ->first();

        if (!$etablissement) {
            return response()->json(['message' => 'Token invalide'], 403);
        }

        $request->merge(['etablissement_id' => $etablissement->id]);
        return $next($request);
    }
}
