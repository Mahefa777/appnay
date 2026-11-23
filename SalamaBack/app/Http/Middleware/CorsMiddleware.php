<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CorsMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        if ($request->isMethod('OPTIONS')) {
            $allowedOrigins = array_map('trim', explode(',', env('CORS_ALLOWED_ORIGINS', 'http://localhost:5173,http://localhost:8000,http://127.0.0.1:5173,http://127.0.0.1:8000,http://localhost:3000,https://appnay.vercel.app')));
            $origin = $request->header('Origin');

            if ($origin && in_array($origin, $allowedOrigins, true)) {
                $response = response('', 204);
                $response->headers->set('Access-Control-Allow-Origin', $origin);
                $response->headers->set('Access-Control-Allow-Credentials', 'true');
                $response->headers->set('Vary', 'Origin');
                $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
                $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin, X-Etablissement-Token, X-Etablissement-Id, X-Personnel-Token');
                return $response;
            }

            return response('', 403);
        }

        $response = $next($request);

        $allowedOrigins = explode(',', env('CORS_ALLOWED_ORIGINS', 'http://localhost:5173,http://localhost:8000,http://127.0.0.1:5173,http://127.0.0.1:8000,http://localhost:3000,https://appnay.vercel.app'));
        $allowedOrigins = array_map('trim', $allowedOrigins);

        $origin = $request->header('Origin');
        if ($origin && in_array($origin, $allowedOrigins, true)) {
            // Origine explicitement autorisée : on la réutilise telle quelle.
            $response->headers->set('Access-Control-Allow-Origin', $origin);
            $response->headers->set('Access-Control-Allow-Credentials', 'true');
            $response->headers->set('Vary', 'Origin');
        }
        // Aucun en-tête d'origine n'est renvoyé pour une origine non listée :
        // le navigateur bloque alors la réponse. Auparavant, la condition
        // « APP_ENV === local » renvoyait l'origine demandée quelle qu'elle
        // soit, ce qui permettait à n'importe quel site de lire les données.
        // En production, définir CORS_ALLOWED_ORIGINS avec les domaines exacts.

        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin, X-Etablissement-Token, X-Etablissement-Id, X-Personnel-Token');

        return $response;
    }
}
