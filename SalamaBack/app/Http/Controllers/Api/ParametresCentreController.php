<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ParametresCentre;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;


class ParametresCentreController extends Controller
{
    /** Récupère l'etablissement_id du personnel connecté */
    private function getEtabId(Request $request): ?int
    {
        $p = auth()->user() ?? $request->user();
        return $p?->etablissement_id ? (int) $p->etablissement_id : null;
    }

    /** Récupère ou crée les paramètres de l'établissement connecté */
    private function getOrCreate(int $etabId): ParametresCentre
    {
        $p = ParametresCentre::where('etablissement_id', $etabId)->first();

        if (!$p) {
            // Charger les infos depuis la table etablissements si elles existent
            $etab = \App\Models\Etablissement::find($etabId);
            $p = ParametresCentre::create([
                'etablissement_id' => $etabId,
                'nom_centre'       => $etab?->nom ?? 'Centre Médical',
                'adresse'          => $etab?->adresse ?? '',
                'telephone'        => $etab?->telephone ?? '',
                'email'            => $etab?->email ?? '',
                'devise'           => 'Ar',
            ]);
        }

        return $p;
    }

    // ── GET /admin/parametres ─────────────────────────────────────────────
    public function index(Request $request): JsonResponse
    {
        try {
            $etabId = $this->getEtabId($request);

            if ($etabId) {
                $parametres = $this->getOrCreate($etabId);
            } else {
                // Fallback global (sans etablissement_id, ex: Utilisateur JWT)
                $parametres = ParametresCentre::whereNull('etablissement_id')->first()
                    ?? ParametresCentre::first();

                if (!$parametres) {
                    $parametres = ParametresCentre::create([
                        'nom_centre' => 'Centre Médical Salama',
                        'adresse'    => '',
                        'telephone'  => '',
                        'email'      => '',
                        'devise'     => 'Ar',
                    ]);
                }
            }

            return response()->json(['success' => true, 'data' => $parametres]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── PUT /admin/parametres ─────────────────────────────────────────────
    public function update(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'nom_centre'       => 'sometimes|string|max:255',
                'adresse'          => 'sometimes|nullable|string|max:500',
                'telephone'        => 'sometimes|nullable|string|max:20',
                'email'            => 'sometimes|nullable|email|max:255',
                'logo_url'         => 'sometimes|nullable|string|max:500',
                'devise'           => 'sometimes|string|max:10',
                'medecin_directeur'=> 'sometimes|nullable|string|max:255',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors'  => $validator->errors(),
                ], 422);
            }

            $etabId = $this->getEtabId($request);

            if ($etabId) {
                $parametres = $this->getOrCreate($etabId);
            } else {
                $parametres = ParametresCentre::whereNull('etablissement_id')->first()
                    ?? ParametresCentre::first();
                if (!$parametres) {
                    $parametres = new ParametresCentre();
                }
            }

            $parametres->update($request->only([
                'nom_centre', 'adresse', 'telephone', 'email',
                'logo_url', 'devise', 'medecin_directeur',
            ]));

            // Synchroniser aussi dans la table établissements si possible
            if ($etabId) {
                \App\Models\Etablissement::where('id', $etabId)->update(array_filter([
                    'nom'       => $request->nom_centre,
                    'adresse'   => $request->adresse,
                    'telephone' => $request->telephone,
                    'email'     => $request->email,
                ]));
            }

            return response()->json([
                'success' => true,
                'message' => 'Paramètres mis à jour avec succès',
                'data'    => $parametres->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── GET /admin/parametres/centre-info ─────────────────────────────────
    public function getCentreInfo(Request $request): JsonResponse
    {
        try {
            $etabId = $this->getEtabId($request);

            if ($etabId) {
                $p = ParametresCentre::where('etablissement_id', $etabId)->first();
            } else {
                $p = ParametresCentre::first();
            }

            if (!$p) {
                return response()->json([
                    'success' => true,
                    'data'    => ['nom_centre' => 'Centre Médical Salama', 'devise' => 'Ar'],
                ]);
            }

            return response()->json(['success' => true, 'data' => $p->informations_entete]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // ── POST /admin/parametres/upload-logo ────────────────────────────────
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
            $etabId = $this->getEtabId($request);

            // Supprimer l'ancien logo local s'il existe
            if ($etabId) {
                $old = ParametresCentre::where('etablissement_id', $etabId)->value('logo_url');
            } else {
                $old = ParametresCentre::whereNull('etablissement_id')->value('logo_url')
                    ?? ParametresCentre::value('logo_url');
            }

            if ($old && str_contains($old, '/storage/logos/')) {
                $oldPath = 'logos/' . basename($old);
                Storage::disk('public')->delete($oldPath);
            }

            // Stocker le nouveau fichier dans storage/app/public/logos/
            $file     = $request->file('logo');
            $filename = 'logo_' . ($etabId ?? 'global') . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path     = $file->storeAs('logos', $filename, 'public');

            if (!$path) {
                throw new \Exception('Échec du stockage du fichier.');
            }

            // URL générée depuis l'hôte de la requête (évite localhost vs 127.0.0.1)
            $baseUrl   = $request->getSchemeAndHttpHost();
            $publicUrl = $baseUrl . '/storage/' . $path;

            // Récupérer ou créer les paramètres
            if ($etabId) {
                $params = $this->getOrCreate($etabId);
            } else {
                $params = ParametresCentre::whereNull('etablissement_id')->first()
                    ?? ParametresCentre::first();
                if (!$params) {
                    $params = ParametresCentre::create([
                        'nom_centre' => 'Centre Médical Salama',
                        'adresse'    => '',
                        'telephone'  => '',
                        'devise'     => 'Ar',
                    ]);
                }
            }

            // Sauvegarder l'URL dans la base de données
            $params->logo_url = $publicUrl;
            $params->save();

            return response()->json([
                'success'  => true,
                'message'  => 'Logo téléchargé avec succès',
                'logo_url' => $publicUrl,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur upload : ' . $e->getMessage(),
            ], 500);
        }
    }
}



