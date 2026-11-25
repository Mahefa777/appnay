<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SuperadminSetting;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class SuperadminSettingsController extends Controller
{
    /**
     * Récupère les paramètres globaux de la plateforme
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $settings = SuperadminSetting::getSettings();
            $logoUrl  = $settings->app_logo_url;
            if ($logoUrl && !str_starts_with($logoUrl, 'http://') && !str_starts_with($logoUrl, 'https://') && !str_starts_with($logoUrl, 'data:')) {
                $settings->app_logo_url = $request->getSchemeAndHttpHost() . '/' . ltrim($logoUrl, '/');
            }

            return response()->json([
                'success' => true,
                'data'    => $settings,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des paramètres : ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Met à jour les paramètres globaux de la plateforme
     */
    public function update(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), SuperadminSetting::validationRules());

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => $validator->errors()->first(),
                    'errors'  => $validator->errors(),
                ], 422);
            }

            $settings = SuperadminSetting::getSettings();
            $settings->update($validator->validated());

            return response()->json([
                'success' => true,
                'message' => 'Paramètres globaux mis à jour avec succès.',
                'data'    => $settings->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour : ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Téléversement du logo officiel de la plateforme SaaS
     */
    public function uploadLogo(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'logo' => 'required|file|mimes:jpeg,jpg,png,gif,svg,webp|max:' . ((SuperadminSetting::getSettings()->max_upload_size_mb ?? 10) * 1024),
        ], [
            'logo.required' => 'Veuillez sélectionner un fichier image.',
            'logo.mimes'    => 'Format accepté : JPG, PNG, GIF, SVG, WebP.',
            'logo.max'      => 'La taille maximale est de ' . (SuperadminSetting::getSettings()->max_upload_size_mb ?? 10) . ' Mo.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first('logo'),
            ], 422);
        }

        try {
            $settings = SuperadminSetting::getSettings();

            // Supprimer l'ancien logo de plateforme s'il était stocké localement
            $oldUrl = $settings->app_logo_url;
            if ($oldUrl && str_contains($oldUrl, '/storage/platform/')) {
                $oldPath = 'platform/' . basename($oldUrl);
                Storage::disk('public')->delete($oldPath);
            }

            $file     = $request->file('logo');
            $filename = 'platform_logo_' . time() . '.' . $file->getClientOriginalExtension();
            $path     = $file->storeAs('platform', $filename, 'public');

            if (!$path) {
                throw new \Exception('Échec de la sauvegarde du fichier.');
            }

            // Synchronisation systématique dans public/storage/platform pour le serveur local Windows/Laragon
            try {
                $publicDir = public_path('storage/platform');
                if (!is_dir($publicDir)) {
                    @mkdir($publicDir, 0755, true);
                }
                @copy(storage_path('app/public/' . $path), $publicDir . DIRECTORY_SEPARATOR . $filename);
            } catch (\Throwable $copyErr) {
                // Non-bloquant : la route /storage/{path} prendra le relais
            }

            $baseUrl   = $request->getSchemeAndHttpHost();
            $publicUrl = $baseUrl . '/storage/' . $path;

            $settings->update(['app_logo_url' => $publicUrl]);

            return response()->json([
                'success'  => true,
                'message'  => 'Logo de la plateforme mis à jour avec succès.',
                'logo_url' => $publicUrl,
                'data'     => $settings->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du téléversement du logo : ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Informations publiques de la plateforme (accessible sans token)
     */
    public function publicInfo(Request $request): JsonResponse
    {
        try {
            $settings = SuperadminSetting::getSettings();
            $logoUrl  = $settings->app_logo_url;
            if ($logoUrl && !str_starts_with($logoUrl, 'http://') && !str_starts_with($logoUrl, 'https://') && !str_starts_with($logoUrl, 'data:')) {
                $logoUrl = $request->getSchemeAndHttpHost() . '/' . ltrim($logoUrl, '/');
            }

            return response()->json([
                'success' => true,
                'data'    => [
                    'app_name'                         => $settings->app_name,
                    'app_slogan'                       => $settings->app_slogan,
                    'app_logo_url'                     => $logoUrl,
                    'devise_defaut'                    => $settings->devise_defaut,
                    'mode_maintenance'                 => $settings->mode_maintenance,
                    'message_maintenance'              => $settings->message_maintenance,
                    'allow_etablissement_registration' => $settings->allow_etablissement_registration,
                    'duree_essai_jours'                => $settings->duree_essai_jours,
                    'email_support'                    => $settings->email_support,
                    'telephone_support'                => $settings->telephone_support,
                    'whatsapp_number'                  => $settings->whatsapp_number,
                    'heures_support'                   => $settings->heures_support,
                    'facebook_url'                     => $settings->facebook_url,
                    'site_web'                         => $settings->site_web,
                    'adresse_siege'                    => $settings->adresse_siege,
                    'force_strong_passwords'           => (bool) $settings->force_strong_passwords,
                    'max_upload_size_mb'               => (int) ($settings->max_upload_size_mb ?? 10),
                    'session_timeout_minutes'          => (int) ($settings->session_timeout_minutes ?? 120),
                    'max_login_attempts'               => (int) ($settings->max_login_attempts ?? 5),
                    'alerte_expiration_jours'          => (int) ($settings->alerte_expiration_jours ?? 7),
                    'cgu_url'                          => $settings->cgu_url,
                    'confidentialite_url'              => $settings->confidentialite_url,
                    'mentions_legales'                 => $settings->mentions_legales,
                ],
            ]);
        } catch (\Exception $e) {
            report($e);

            return response()->json([
                'success' => true,
                'data' => [
                    'app_name'                         => 'Salama',
                    'app_slogan'                       => 'Plateforme de Gestion Médicale Multi-Établissements',
                    'app_logo_url'                     => null,
                    'devise_defaut'                    => 'Ar',
                    'mode_maintenance'                 => false,
                    'message_maintenance'              => null,
                    'allow_etablissement_registration' => true,
                    'duree_essai_jours'                => 14,
                    'email_support'                    => 'support@salama.mg',
                    'telephone_support'                => '+261 34 00 000 00',
                    'whatsapp_number'                  => '+261 34 00 000 00',
                    'heures_support'                   => 'Lundi - Vendredi: 08h00 - 17h00',
                    'facebook_url'                     => null,
                    'site_web'                         => null,
                    'adresse_siege'                    => 'Antananarivo, Madagascar',
                    'force_strong_passwords'           => false,
                    'max_upload_size_mb'               => 10,
                    'session_timeout_minutes'          => 120,
                    'max_login_attempts'               => 5,
                    'alerte_expiration_jours'          => 7,
                    'cgu_url'                          => null,
                    'confidentialite_url'              => null,
                    'mentions_legales'                 => '© ' . date('Y') . ' Salama SaaS. Tous droits réservés.',
                ],
            ]);
        }
    }
}
