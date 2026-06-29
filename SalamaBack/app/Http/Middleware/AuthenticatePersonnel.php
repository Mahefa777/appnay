<?php
namespace App\Http\Middleware;

use Closure;
use App\Models\Personnel;
use Illuminate\Http\Request;

class AuthenticatePersonnel
{
    public function handle(Request $request, Closure $next)
    {
        $token = null;
        if ($request->bearerToken()) {
            $token = $request->bearerToken();
        } elseif ($request->header('X-Personnel-Token')) {
            $token = $request->header('X-Personnel-Token');
        } elseif ($request->input('personnel_token')) {
            $token = $request->input('personnel_token');
        }

        if (!$token) {
            return response()->json(['success' => false, 'message' => 'Token manquant'], 401);
        }

        $personnel = Personnel::where('api_token', $token)->where('is_active', true)->first();
        if (!$personnel) {
            return response()->json(['success' => false, 'message' => 'Token invalide ou expiré'], 401);
        }

        auth()->setUser($personnel);
        $request->setUserResolver(function () use ($personnel) { return $personnel; });

        return $next($request);
    }
}
