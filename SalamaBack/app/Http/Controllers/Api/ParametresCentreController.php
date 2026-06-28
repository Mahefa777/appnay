<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ParametresCentre;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class ParametresCentreController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $parametres = ParametresCentre::first();

            if (!$parametres) {
                $parametres = ParametresCentre::create([
                    'nom_centre' => 'Centre Médical Salama',
                    'adresse' => '',
                    'telephone' => '',
                    'email' => '',
                    'devise' => 'Ar',
                ]);
            }

            return response()->json([
                'success' => true,
                'data' => $parametres
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'nom_centre' => 'sometimes|string|max:255',
                'adresse' => 'sometimes|string|max:500',
                'telephone' => 'sometimes|string|max:20',
                'email' => 'sometimes|nullable|email|max:255',
                'logo_url' => 'sometimes|nullable|string|max:500',
                'devise' => 'sometimes|string|max:10',
                'medecin_directeur' => 'sometimes|nullable|string|max:255',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            $parametres = ParametresCentre::first();

            if (!$parametres) {
                $parametres = ParametresCentre::create($request->all());
            } else {
                $parametres->update($request->all());
            }

            return response()->json([
                'success' => true,
                'message' => 'Paramètres mis à jour avec succès',
                'data' => $parametres->fresh()
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function getCentreInfo(): JsonResponse
    {
        try {
            $parametres = ParametresCentre::first();

            if (!$parametres) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'nom_centre' => 'Centre Médical Salama',
                        'devise' => 'Ar',
                    ]
                ]);
            }

            return response()->json([
                'success' => true,
                'data' => $parametres->informations_entete
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
