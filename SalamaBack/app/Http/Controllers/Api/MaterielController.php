<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Materiel;
use App\Models\MaterielComposant;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class MaterielController extends Controller
{
    /**
     * Récupère l'établissement_id du personnel authentifié ou depuis le token d'établissement.
     */
    private function getEtablissementId(): ?int
    {
        // Essayer d'abord depuis l'utilisateur authentifié (personnel)
        $personnel = auth()->user() ?? request()->user();
        if ($personnel && isset($personnel->etablissement_id)) {
            return (int) $personnel->etablissement_id;
        }

        // Sinon, essayer depuis le token d'établissement dans le header
        $token = request()->header('X-Etablissement-Token') ?? request()->bearerToken();
        if ($token) {
            $etablissement = \App\Models\Etablissement::where('token_permanent', $token)
                ->where('is_active', true)
                ->first();
            if ($etablissement) {
                return (int) $etablissement->id;
            }
        }

        return null;
    }

    /**
     * Afficher la liste des matériels
     */
    public function index(Request $request): JsonResponse
    {
        $query = Materiel::with('composants');

        // Filtrer par établissement si la colonne existe
        $etablissementId = $this->getEtablissementId();
        $hasEtablissementColumn = \Illuminate\Support\Facades\Schema::hasColumn('materiels', 'etablissement_id');
        if ($hasEtablissementColumn && $etablissementId) {
            $query->where('etablissement_id', $etablissementId);
        }

        // Recherche par nom
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where('nom', 'LIKE', "%{$search}%");
        }

        // Filtrage par catégorie
        if ($request->filled('categorie')) {
            $query->where('categorie', $request->get('categorie'));
        }

        // Filtrage par type (ensemble ou simple)
        if ($request->filled('type')) {
            if ($request->get('type') === 'ensemble') {
                $query->where('est_ensemble', true);
            } elseif ($request->get('type') === 'simple') {
                $query->where('est_ensemble', false);
            }
        }

        // Tri
        $sortBy = $request->get('sort_by', 'nom');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $materiels = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $materiels
        ]);
    }

    /**
     * Créer un nouveau matériel
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'nom'         => 'required|string|max:150',
                'quantite'    => 'nullable|integer|min:0|max:65535',
                'categorie'   => 'nullable|string|max:100',
                'observation' => 'nullable|string|max:255',
                'est_ensemble'=> 'nullable|boolean',
                'composants'  => 'nullable|array',
            ]);

            // Séparer composants du reste
            $composants = $validated['composants'] ?? [];
            unset($validated['composants']);

            // Créer le matériel
            $materiel = Materiel::create($validated);

            // Créer les composants si présents
            if (!empty($composants)) {
                foreach ($composants as $composant) {
                    if (!empty($composant['nom_composant'])) {
                        $composant['materiel_id'] = $materiel->id;
                        MaterielComposant::create($composant);
                    }
                }
            }

            return response()->json([
                'success' => true,
                'data'    => $materiel->load('composants'),
                'message' => 'Matériel créé avec succès'
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors'  => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher un matériel spécifique
     */
    public function show($id): JsonResponse
    {
        $materiel = Materiel::with('composants')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $materiel
        ]);
    }

    /**
     * Mettre à jour un matériel
     */
    public function update(Request $request, $id): JsonResponse
    {
        $materiel = Materiel::findOrFail($id);
        
        $validated = $request->validate(Materiel::validationRulesUpdate());

        try {
            $materiel->update($validated);

            // Gestion des composants si c'est un ensemble
            if ($request->has('composants')) {
                // Supprimer les anciens composants
                $materiel->composants()->delete();

                // Ajouter les nouveaux composants
                if (is_array($request->get('composants'))) {
                    foreach ($request->get('composants') as $composantData) {
                        if (!empty($composantData['nom_composant'])) {
                            $composantData['materiel_id'] = $materiel->id;
                            MaterielComposant::create($composantData);
                        }
                    }
                }
            }

            // Recharger avec les composants
            $materiel->load('composants');

            return response()->json([
                'success' => true,
                'data' => $materiel,
                'message' => 'Matériel mis à jour avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer un matériel
     */
    public function destroy($id): JsonResponse
    {
        $materiel = Materiel::findOrFail($id);

        try {
            $materiel->delete();

            return response()->json([
                'success' => true,
                'message' => 'Matériel supprimé avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les catégories disponibles
     */
    public function categories(): JsonResponse
    {
        try {
            $query = Materiel::select('categorie')
                ->whereNotNull('categorie')
                ->distinct()
                ->orderBy('categorie');

            // Filtrer par établissement si la colonne existe
            $etablissementId = $this->getEtablissementId();
            $hasEtablissementColumn = \Illuminate\Support\Facades\Schema::hasColumn('materiels', 'etablissement_id');
            if ($hasEtablissementColumn && $etablissementId) {
                $query->where('etablissement_id', $etablissementId);
            }

            $categories = $query->pluck('categorie');

            return response()->json([
                'success' => true,
                'data' => $categories
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des catégories: ' . $e->getMessage(),
                'data' => []
            ], 500);
        }
    }

    /**
     * Obtenir les statistiques
     */
    public function statistiques(Request $request): JsonResponse
    {
        try {
            $base = Materiel::query();

            // Filtrer par établissement si la colonne existe
            $etablissementId = $this->getEtablissementId();
            $hasEtablissementColumn = \Illuminate\Support\Facades\Schema::hasColumn('materiels', 'etablissement_id');
            if ($hasEtablissementColumn && $etablissementId) {
                $base->where('etablissement_id', $etablissementId);
            }

            $total         = (clone $base)->count();
            $ensembles     = (clone $base)->where('est_ensemble', true)->count();
            $simples       = (clone $base)->where('est_ensemble', false)->count();
            $totalQuantite = (clone $base)->sum('quantite');

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'ensembles' => $ensembles,
                    'simples' => $simples,
                    'total_quantite' => $totalQuantite,
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage(),
                'data' => [
                    'total' => 0,
                    'ensembles' => 0,
                    'simples' => 0,
                    'total_quantite' => 0,
                ]
            ], 500);
        }
    }
}
