<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TraitementPatient;
use App\Models\TraitementLigne;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TraitementController extends Controller
{
    /**
     * Afficher la liste des dossiers de traitements
     */
    public function index(Request $request): JsonResponse
    {
        $query = TraitementPatient::with('traitements');

        // Recherche par nom, prénom, téléphone
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function($q) use ($search) {
                $q->where('nom', 'LIKE', "%{$search}%")
                  ->orWhere('prenom', 'LIKE', "%{$search}%")
                  ->orWhere('telephone', 'LIKE', "%{$search}%");
            });
        }

        // Filtrage par date de début
        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->get('date_debut'));
        }

        // Filtrage par date de fin
        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->get('date_fin'));
        }

        // Tri par created_at desc
        $query->orderBy('created_at', 'desc');

        // Pagination
        $perPage = $request->get('per_page', 15);
        $dossiers = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $dossiers
        ]);
    }

    /**
     * Créer un nouveau dossier de traitement complet
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'nom'          => 'required|string|max:100',
            'prenom'       => 'required|string|max:100',
            'age'          => 'nullable|string|max:10',
            'adresse'      => 'nullable|string|max:255',
            'profession'   => 'nullable|string|max:100',
            'telephone'    => 'nullable|string|max:100',
            'ta'           => 'nullable|string|max:20',
            'temperature'  => 'nullable|string|max:10',
            'spo2'         => 'nullable|string|max:10',
            'fc'           => 'nullable|string|max:10',
            'traitements'              => 'nullable|array',
            'traitements.*.medicament' => 'required|string|max:150',
            'traitements.*.type'       => 'nullable|string|max:50',
            'traitements.*.date_1'     => 'nullable|date',
            'traitements.*.dose_1'     => 'nullable|string|max:50',
            'traitements.*.date_2'     => 'nullable|date',
            'traitements.*.dose_2'     => 'nullable|string|max:50',
            'traitements.*.date_3'     => 'nullable|date',
            'traitements.*.dose_3'     => 'nullable|string|max:50',
            'traitements.*.date_4'     => 'nullable|date',
            'traitements.*.dose_4'     => 'nullable|string|max:50',
            'traitements.*.date_5'     => 'nullable|date',
            'traitements.*.dose_5'     => 'nullable|string|max:50',
            'traitements.*.notes'      => 'nullable|string',
        ]);

        try {
            // Créer le patient
            $patient = TraitementPatient::create($request->only([
                'nom','prenom','age','adresse','profession','telephone',
                'ta','temperature','spo2','fc'
            ]));

            // Créer les lignes de médicaments
            if ($request->filled('traitements')) {
                foreach ($request->traitements as $index => $ligne) {
                    $patient->traitements()->create([...$ligne, 'ordre' => $index]);
                }
            }

            return response()->json([
                'success' => true,
                'data'    => $patient->load('traitements'),
                'message' => 'Dossier créé avec succès'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher un dossier de traitement complet
     */
    public function show($id): JsonResponse
    {
        $dossier = TraitementPatient::with('traitements')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $dossier
        ]);
    }

    /**
     * Mettre à jour un dossier de traitement
     */
    public function update(Request $request, $id): JsonResponse
    {
        $dossier = TraitementPatient::findOrFail($id);

        $request->validate([
            'nom'          => 'required|string|max:100',
            'prenom'       => 'required|string|max:100',
            'age'          => 'nullable|string|max:10',
            'adresse'      => 'nullable|string|max:255',
            'profession'   => 'nullable|string|max:100',
            'telephone'    => 'nullable|string|max:100',
            'ta'           => 'nullable|string|max:20',
            'temperature'  => 'nullable|string|max:10',
            'spo2'         => 'nullable|string|max:10',
            'fc'           => 'nullable|string|max:10',
            'traitements'              => 'nullable|array',
            'traitements.*.medicament' => 'required|string|max:150',
            'traitements.*.type'       => 'nullable|string|max:50',
            'traitements.*.date_1'     => 'nullable|date',
            'traitements.*.dose_1'     => 'nullable|string|max:50',
            'traitements.*.date_2'     => 'nullable|date',
            'traitements.*.dose_2'     => 'nullable|string|max:50',
            'traitements.*.date_3'     => 'nullable|date',
            'traitements.*.dose_3'     => 'nullable|string|max:50',
            'traitements.*.date_4'     => 'nullable|date',
            'traitements.*.dose_4'     => 'nullable|string|max:50',
            'traitements.*.date_5'     => 'nullable|date',
            'traitements.*.dose_5'     => 'nullable|string|max:50',
            'traitements.*.notes'      => 'nullable|string',
        ]);

        try {
            // Mettre à jour le patient
            $dossier->update($request->only([
                'nom','prenom','age','adresse','profession','telephone',
                'ta','temperature','spo2','fc'
            ]));

            // Supprimer les anciennes lignes et recréer
            $dossier->traitements()->delete();

            if ($request->filled('traitements')) {
                foreach ($request->traitements as $index => $ligne) {
                    $dossier->traitements()->create([...$ligne, 'ordre' => $index]);
                }
            }

            return response()->json([
                'success' => true,
                'data'    => $dossier->load('traitements'),
                'message' => 'Modifié avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer un dossier de traitement (soft delete)
     */
    public function destroy($id): JsonResponse
    {
        $dossier = TraitementPatient::findOrFail($id);

        try {
            $dossier->delete();

            return response()->json([
                'success' => true,
                'message' => 'Supprimé avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les statistiques
     */
    public function statistiques(): JsonResponse
    {
        try {
            return response()->json([
                'success' => true,
                'data' => [
                    'total'      => TraitementPatient::count(),
                    'ce_mois'    => TraitementPatient::whereMonth('created_at', now()->month)->count(),
                    'cette_semaine' => TraitementPatient::whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage(),
                'data' => [
                    'total' => 0,
                    'ce_mois' => 0,
                    'cette_semaine' => 0,
                ]
            ], 500);
        }
    }
}
