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
    public function index(): JsonResponse
    {
        try {
            $settings = SuperadminSetting::getSettings();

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
            'logo' => 'required|file|mimes:jpeg,jpg,png,gif,svg,webp|max:2048',
        ], [
            'logo.required' => 'Veuillez sélectionner un fichier image.',
            'logo.mimes'    => 'Format accepté : JPG, PNG, GIF, SVG, WebP.',
            'logo.max'      => 'La taille maximale est de 2 Mo.',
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
    public function publicInfo(): JsonResponse
    {
        try {
            $settings = SuperadminSetting::getSettings();

            return response()->json([
                'success' => true,
                'data'    => [
                    'app_name'                         => $settings->app_name,
                    'app_slogan'                       => $settings->app_slogan,
                    'app_logo_url'                     => $settings->app_logo_url,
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
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
