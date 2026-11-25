<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Carbon\Carbon;

class AuthController extends Controller
{
    /**
     * Login user and create token
     */
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (Auth::attempt($credentials)) {
            $user = Auth::user();
            
            // Check if user is active
            if (!$user->is_active) {
                Auth::logout();
                return response()->json([
                    'success' => false,
                    'message' => 'Votre compte a été désactivé'
                ], 403);
            }

            // Revoke previous tokens
            $user->tokens()->delete();
            
            $token = $user->createToken('api-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'data' => [
                    'user' => $user,
                    'token' => $token,
                    'expires_at' => Carbon::now()->addHours(24)->toISOString()
                ],
                'message' => 'Connexion réussie'
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Identifiants incorrects'
        ], 401);
    }

    /**
     * Register a new user
     */
    public function register(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6|confirmed',
            'role' => 'sometimes|string|in:doctor,nurse,pharmacist,secretary,manager'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role ?? 'nurse',
            'is_active' => true,
            'email_verified_at' => Carbon::now()
        ]);

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $user,
                'token' => $token,
                'expires_at' => Carbon::now()->addHours(24)->toISOString()
            ],
            'message' => 'Inscription réussie'
        ], 201);
    }

    /**
     * Logout user (Revoke the token)
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Déconnexion réussie'
        ]);
    }

    /**
     * Refresh the token
     */
    public function refresh(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->currentAccessToken()->delete();
        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $user,
                'token' => $token,
                'expires_at' => Carbon::now()->addHours(24)->toISOString()
            ],
            'message' => 'Token rafraîchi avec succès'
        ]);
    }

    /**
     * Get the authenticated user
     */
    public function user(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $request->user()
        ]);
    }

    /**
     * Change password
     */
    public function changePassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Le mot de passe actuel est incorrect'
            ], 422);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        // Revoke all tokens for security
        $user->tokens()->delete();
        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'data' => [
                'token' => $token,
                'expires_at' => Carbon::now()->addHours(24)->toISOString()
            ],
            'message' => 'Mot de passe changé avec succès'
        ]);
    }

    /**
     * Request password reset
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Adresse email invalide',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::where('email', $request->email)->first();
        if ($user) {
            $token = Str::random(60);
            $user->reset_token = $token;
            $user->reset_token_expires_at = Carbon::now()->addHours(1);
            $user->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Si cet email correspond à un compte, un lien de réinitialisation sera envoyé'
        ]);
    }

    /**
     * Reset password
     */
    public function resetPassword(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
            'token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::where('email', $request->email)
            ->where('reset_token', $request->token)
            ->where('reset_token_expires_at', '>', Carbon::now())
            ->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Token de réinitialisation invalide ou expiré'
            ], 422);
        }

        $user->password = Hash::make($request->password);
        $user->reset_token = null;
        $user->reset_token_expires_at = null;
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Mot de passe réinitialisé avec succès'
        ]);
    }

    /**
     * Diagnostic temporaire de la connexion et du compte superadministrateur.
     */
    public function diagnosticAuth(): JsonResponse
    {
        try {
            \Illuminate\Support\Facades\DB::select('SELECT 1');
            $superadmin = User::where('email', 'madascripttritor@salama.com')->first();

            return response()->json([
                'database' => 'ok',
                'ssl_mode' => env('DB_SSLMODE'),
                'ssl_ca_configured' => (bool) env('MYSQL_ATTR_SSL_CA'),
                'ssl_verify_configured' => env('MYSQL_ATTR_SSL_VERIFY_SERVER_CERT'),
                'superadmin_exists' => (bool) $superadmin,
                'superadmin_role' => $superadmin?->role,
                'superadmin_active' => $superadmin ? (bool) $superadmin->is_active : null,
            ]);
        } catch (\Throwable $e) {
            report($e);
            return response()->json([
                'database' => 'error',
                'ssl_mode' => env('DB_SSLMODE'),
                'ssl_ca_configured' => (bool) env('MYSQL_ATTR_SSL_CA'),
                'ssl_verify_configured' => env('MYSQL_ATTR_SSL_VERIFY_SERVER_CERT'),
                'exception' => get_class($e),
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Validate token
     */
    public function validateToken(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();
        
        return response()->json([
            'success' => true,
            'data' => [
                'valid' => true,
                'expires_at' => $token ? $token->created_at->addHours(24)->toISOString() : null
            ]
        ]);
    }
}
