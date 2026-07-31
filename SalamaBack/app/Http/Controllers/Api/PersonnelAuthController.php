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

        $allowedPostes = $existingCount === 0
            ? ['admin', 'gerant', 'medecin', 'docteur', 'infirmiere', 'pharmacien']
            : ['medecin', 'docteur', 'infirmiere', 'pharmacien'];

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
                            'message' => "Limite du personnel atteinte ($currentStaff/$staffLimit). Contactez l'administrateur.",
                            'code' => 'STAFF_LIMIT_EXCEEDED',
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
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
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

            $parts  = explode(' ', trim($request->nom_complet), 2);
            $prenom = $parts[0] ?? '';
            $nom    = $parts[1] ?? '';

            $personnel = Personnel::where('etablissement_id', $request->etablissement_id)
                ->where('is_active', true)
                ->where(function($q) use ($prenom, $nom) {
                    $q->where(function($q2) use ($prenom, $nom) {
                        $q2->whereRaw('LOWER(prenom) = ?', [strtolower($prenom)])
                           ->whereRaw('UPPER(nom) = ?', [strtoupper($nom)]);
                    });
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
            $personnel->api_token_expires_at = now()->addDays(30);
            $personnel->save();

            return response()->json([
                'success'   => true,
                'token'     => $token,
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
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function logout(Request $request)
    {
        $token = $request->bearerToken();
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
