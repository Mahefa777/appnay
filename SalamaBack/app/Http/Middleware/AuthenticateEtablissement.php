<?php

namespace App\Http\Middleware;

use App\Models\Etablissement;
use App\Models\Personnel;
use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

/**
 * Authentifie la requête ET résout l'établissement de rattachement.
 *
 * Règle de sécurité : l'en-tête `X-Etablissement-Id` n'est jamais considéré
 * comme une preuve d'identité. Il sert uniquement à vérifier que le client
 * demande bien les données de l'établissement auquel son jeton donne accès.
 * Sans jeton valide, la requête est rejetée en 401 (avant la correction, un
 * simple en-tête suffisait à lire les données de n'importe quel centre).
 */
class AuthenticateEtablissement
{
    public function handle(Request $request, Closure $next): Response
    {
        [$person, $etablissement] = $this->resolveCredentials($request);

        if (!$person && !$etablissement) {
            return response()->json([
                'success' => false,
                'message' => 'Non authentifié',
                'code'    => 'UNAUTHENTICATED',
            ], 401);
        }

        // L'établissement estdetermined par le jeton, jamais par l'en-tête seul.
        $etabId = $etablissement?->id ?? ($person->etablissement_id ?? null);

        // Si un en-tête X-Etablissement-Id est présent, il doit correspondre à
        // l'établissement du jeton : sinon on refuse (tentative de traversée
        // d'un établissement vers un autre).
        $headerId = $request->header('X-Etablissement-Id') ?? $request->get('etablissement_id');
        if ($headerId && $etabId && (int) $headerId !== (int) $etabId) {
            return response()->json([
                'success' => false,
                'message' => 'Accès refusé : cet établissement ne correspond pas à votre session.',
                'code'    => 'ETABLISSEMENT_MISMATCH',
            ], 403);
        }

        // Aucun en-tête : on injecte l'identifiant résolu pour que les
        // contrôleurs puissent s'en servir sans refaire la résolution.
        if ($etabId) {
            $request->headers->set('X-Etablissement-Id', (string) $etabId);
            $request->merge(['etablissement_id' => $etabId]);
        }

        if ($person) {
            auth()->setUser($person);
            $request->setUserResolver(fn () => $person);
        }

        return $next($request);
    }

    /**
     * Résout le personnel puis l'établissement à partir des jetons présents.
     *
     * @return array{0: ?Personnel, 1: ?Etablissement}
     */
    private function resolveCredentials(Request $request): array
    {
        $token = $request->bearerToken()
            ?? $request->header('X-Personnel-Token')
            ?? $request->header('X-Etablissement-Token');

        if ($token) {
            // 1. Jeton personnel
            $personnel = Personnel::with('etablissement')
                ->where('api_token', $token)
                ->where('is_active', true)
                ->first();

            if ($personnel) {
                if ($personnel->api_token_expires_at && $personnel->api_token_expires_at->isPast()) {
                    return [null, null];
                }
                if ($personnel->etablissement && !$personnel->etablissement->is_active) {
                    return [null, null];
                }
                return [$personnel, $personnel->etablissement];
            }

            // 2. Jeton d'établissement
            $etab = Etablissement::where('token_permanent', $token)
                ->where('is_active', true)
                ->first();
            if ($etab) {
                return [null, $etab];
            }

            // 3. Jeton Sanctum (super administrateur)
            $accessToken = PersonalAccessToken::findToken($token);
            $user = $accessToken?->tokenable;
            if ($user) {
                return [$user, null];
            }
        }

        return [null, null];
    }
}