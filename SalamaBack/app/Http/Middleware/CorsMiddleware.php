<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CorsMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $origin = $request->headers->get('Origin');

        if ($origin && !$this->isOriginAllowed($origin)) {
            if ($request->isMethod('OPTIONS')) {
                return response('', 403);
            }

            return $next($request);
        }

        if ($request->isMethod('OPTIONS')) {
            $response = response('', 204);
        } else {
            $response = $next($request);
        }

        if ($origin) {
            $response->headers->set('Access-Control-Allow-Origin', $origin);
            $response->headers->set('Vary', 'Origin', false);
        }

        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept, Origin, X-Requested-With, X-Etablissement-Token, X-Etablissement-Id, X-Personnel-Token, X-CSRF-TOKEN, X-XSRF-TOKEN');
        $response->headers->set('Access-Control-Max-Age', '3600');

        return $response;
    }

    private function isOriginAllowed(string $origin): bool
    {
        if ($origin === 'https://salama-medical.vercel.app') {
            return true;
        }

        if ($origin === rtrim((string) env('FRONTEND_URL', ''), '/')) {
            return true;
        }

        $allowedOrigins = config('cors.allowed_origins', []);

        if (in_array($origin, $allowedOrigins, true)) {
            return true;
        }

        foreach (config('cors.allowed_origins_patterns', []) as $pattern) {
            if (preg_match($pattern, $origin)) {
                return true;
            }
        }

        return false;
    }
}
