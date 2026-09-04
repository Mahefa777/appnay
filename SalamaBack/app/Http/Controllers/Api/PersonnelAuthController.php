<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Personnel;
use App\Models\Etablissement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class PersonnelAuthController extends Controller
{
    public function register(Request $request)
    {
        $existingCount = \App\Models\Personnel::where('etablissement_id', $request->etablissement_id)->count();

        // Admin non autorisé via l'inscription publique
        $allowedPostes = ['gerant', 'medecin', 'docteur', 'infirmiere', 'pharmacien', 'responsable'];

        $request->validate([
            'etablissement_id' => 'required|exists:etablissements,id',
            'nom'              => 'required|string|max:100',
            'prenom'           => 'required|string|max:100',
            'poste'            => 'required|in:' . implode(',', $allowedPostes),
            'password'         => 'required|string|min:6|confirmed',
        ]);

        try {
            $etablissement = Etablissement::where('id', $request->etablissement_id)
                ->where('is_active', true)->first();

            if (!$etablissement) {
                return response()->json([
                    'success' => false,
                    'message' => 'Établissement invalide ou inactif'
                ], 403);
            }

            $subscription = $etablissement->activeSubscription;
            if ($subscription) {
                $staffLimit = $subscription->getLimit('max_staff');
                if ($staffLimit !== null && $staffLimit > 0) {
                    $currentStaff = \App\Models\Personnel::where('etablissement_id', $request->etablissement_id)->count();
                    if ($currentStaff >= $staffLimit) {
                        return response()->json([
                            'success' => false,
                            'message' => "Limite du personnel atteinte ($currentStaff/$staffLimit). Veuillez mettre à niveau votre abonnement.",
                            'code' => 'STAFF_LIMIT_EXCEEDED',
                            'limit_type' => 'staff',
                            'limit_name' => 'membres du personnel',
                            'current_usage' => $currentStaff,
                            'limit' => $staffLimit,
                            'upgrade_required' => true,
                        ], 403);
                    }
                }
            }

            $personnel = Personnel::create([
                'etablissement_id' => $request->etablissement_id,
                'nom'              => strtoupper(trim($request->nom)),
                'prenom'           => ucfirst(strtolower(trim($request->prenom))),
                'poste'            => $request->poste,
                'password'         => bcrypt($request->password),
                'is_active'        => true,
            ]);

            if ($subscription) {
                $subscription->incrementUsage('staff');
            }

            return response()->json([
                'success'   => true,
                'message'   => 'Inscription réussie. Vous pouvez maintenant vous connecter.',
                'personnel' => [
                    'id'         => $personnel->id,
                    'nom_complet'=> $personnel->nom_complet,
                    'poste'      => $personnel->poste,
                ]
            ], 201);

        } catch (\Exception $e) {
            \Log::error('Personnel register error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'inscription'
            ], 500);
        }
    }

    public function login(Request $request)
    {
        $request->validate([
            'etablissement_id' => 'required|integer',
            'nom_complet'      => 'required|string',
            'password'         => 'required|string',
        ]);

        try {

            $input = trim($request->nom_complet);
            $inputClean = strtolower($input);
            $etabId = (int) $request->etablissement_id;

            $personnel = Personnel::where('etablissement_id', $etabId)
                ->where('is_active', true)
                ->where(function($q) use ($inputClean) {
                    $q->whereRaw('LOWER(email) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(nom) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(prenom) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(CONCAT(prenom, " ", nom)) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(CONCAT(nom, " ", prenom)) = ?', [$inputClean])
                      ->orWhereRaw('LOWER(CONCAT(prenom, nom)) = ?', [str_replace(' ', '', $inputClean)])
                      ->orWhereRaw('LOWER(CONCAT(nom, prenom)) = ?', [str_replace(' ', '', $inputClean)]);

                    if (str_contains($inputClean, ' ')) {
                        $words = array_values(array_filter(explode(' ', $inputClean)));
                        if (count($words) >= 2) {
                            $firstWord = $words[0];
                            $remainingWords = implode(' ', array_slice($words, 1));
                            $lastWord = end($words);
                            $firstWords = implode(' ', array_slice($words, 0, -1));

                            $q->orWhere(function($sub) use ($firstWord, $remainingWords) {
                                $sub->whereRaw('LOWER(prenom) = ?', [$firstWord])
                                    ->whereRaw('LOWER(nom) = ?', [$remainingWords]);
                            })->orWhere(function($sub) use ($firstWord, $remainingWords) {
                                $sub->whereRaw('LOWER(nom) = ?', [$firstWord])
                                    ->whereRaw('LOWER(prenom) = ?', [$remainingWords]);
                            })->orWhere(function($sub) use ($firstWords, $lastWord) {
                                $sub->whereRaw('LOWER(prenom) = ?', [$firstWords])
                                    ->whereRaw('LOWER(nom) = ?', [$lastWord]);
                            })->orWhere(function($sub) use ($firstWords, $lastWord) {
                                $sub->whereRaw('LOWER(nom) = ?', [$firstWords])
                                    ->whereRaw('LOWER(prenom) = ?', [$lastWord]);
                            });
                        }
                    }
                })
                ->first();

            if (!$personnel) {
                return response()->json([
                    'success' => false,
                    'message' => 'Personnel introuvable dans cet établissement'
                ], 401);
            }

            if (!Hash::check($request->password, $personnel->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Mot de passe incorrect'
                ], 401);
            }

            $token = bin2hex(random_bytes(40));
            $personnel->api_token = $token;
            $personnel->api_token_expires_at = now()->addDays(2); // Expiration en 2 jours
            $personnel->save();

            return response()->json([
                'success'   => true,
                'token'     => $token,
                'expires_at'=> $personnel->api_token_expires_at->toISOString(),
                'personnel' => [
                    'id'               => $personnel->id,
                    'nom_complet'      => $personnel->nom_complet,
                    'poste'            => $personnel->poste,
                    'etablissement_id' => $personnel->etablissement_id,
                ],
                'message' => 'Connexion réussie'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            \Log::error('Personnel login error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la connexion'
            ], 500);
        }
    }

    public function refresh(Request $request)
    {
        $token = $request->bearerToken() ?? $request->header('X-Personnel-Token');
        if (!$token) {
            return response()->json(['success' => false, 'message' => 'Token manquant'], 401);
        }

        $personnel = Personnel::where('api_token', $token)->first();
        if (!$personnel || !$personnel->is_active) {
            return response()->json(['success' => false, 'message' => 'Token invalide ou compte inactif'], 401);
        }

        $newToken = bin2hex(random_bytes(40));
        $personnel->api_token = $newToken;
        $personnel->api_token_expires_at = now()->addDays(2);
        $personnel->save();

        return response()->json([
            'success'    => true,
            'token'      => $newToken,
            'expires_at' => $personnel->api_token_expires_at->toISOString(),
            'message'    => 'Token rafraîchi avec succès'
        ]);
    }

    public function logout(Request $request)
    {
        $token = $request->bearerToken() ?? $request->header('X-Personnel-Token');
        if (!$token) {
            return response()->json(['success' => false, 'message' => 'Token manquant'], 401);
        }

        $personnel = Personnel::where('api_token', $token)->first();
        if (!$personnel) {
            return response()->json(['success' => false, 'message' => 'Token invalide'], 401);
        }

        $personnel->api_token = null;
        $personnel->api_token_expires_at = null;
        $personnel->save();

        return response()->json(['success' => true, 'message' => 'Déconnecté']);
    }

    public function index(Request $request)
    {
        $personnel = auth()->user() ?? $request->user();
        $etabId    = $personnel?->etablissement_id;

        $liste = Personnel::when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
            ->where('is_active', true)
            ->get(['id', 'nom', 'prenom', 'poste']);

        return response()->json([
            'success' => true,
            'data'    => $liste,
            'message' => 'Liste du personnel récupérée avec succès'
        ]);
    }
}
