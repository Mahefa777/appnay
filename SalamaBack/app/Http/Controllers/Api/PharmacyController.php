<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pharmacy;
use App\Models\Staff;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class PharmacyController extends Controller
{
    /**
     * Afficher la liste des pharmacies
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Pharmacy::with(['pharmacien']);

            // Filtrage par statut
            if ($request->has('actif')) {
                $query->where('actif', $request->boolean('actif'));
            }

            // Recherche
            if ($request->has('search')) {
                $query->search($request->get('search'));
            }

            // Tri
            $sortBy = $request->get('sort_by', 'nom');
            $sortOrder = $request->get('sort_order', 'asc');
            $query->orderBy($sortBy, $sortOrder);

            // Pagination
            $perPage = $request->get('per_page', 15);
            $pharmacies = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $pharmacies,
                'message' => 'Pharmacies récupérées avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des pharmacies: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Créer une nouvelle pharmacie
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // Nettoyer pharmacien_id si vide
            if ($request->has('pharmacien_id') && ($request->get('pharmacien_id') === '' || $request->get('pharmacien_id') === '0')) {
                $request->merge(['pharmacien_id' => null]);
            }

            // Gérer heures_ouverture avant validation (tableau JSON => chaîne JSON)
            $heures = $this->normalizeHeuresOuverture($request->get('heures_ouverture'));
            if (is_string($heures)) {
                $request->merge(['heures_ouverture' => $heures]);
            }

            $validated = $request->validate(Pharmacy::validationRules());

            // Attribuer l'etablissement_id si manquant
            if (empty($validated['etablissement_id'])) {
                $etabId = $request->header('X-Etablissement-Id') ?? $request->get('etablissement_id');
                $user = auth()->user() ?? $request->user();
                if (!$etabId && $user && !empty($user->etablissement_id)) {
                    $etabId = $user->etablissement_id;
                }
                if ($etabId) {
                    $validated['etablissement_id'] = $etabId;
                }
            }

            // Encoder heures_ouverture en JSON si c'est resté un tableau
            if (isset($validated['heures_ouverture']) && (is_array($validated['heures_ouverture']) || is_object($validated['heures_ouverture']))) {
                $validated['heures_ouverture'] = json_encode($validated['heures_ouverture']);
            }

            // S'assurer que actif est un booléen
            if (isset($validated['actif'])) {
                $validated['actif'] = filter_var($validated['actif'], FILTER_VALIDATE_BOOLEAN);
            }

            $pharmacy = Pharmacy::create($validated);

            // Charger les relations
            $pharmacy->load('pharmacien');

            return response()->json([
                'success' => true,
                'data' => $pharmacy,
                'message' => 'Pharmacie créée avec succès'
            ], 201);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la pharmacie: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher une pharmacie spécifique
     */
    public function show(int $id): JsonResponse
    {
        try {
            $pharmacy = Pharmacy::with(['pharmacien', 'medicines'])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $pharmacy,
                'message' => 'Pharmacie récupérée avec succès'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Pharmacie non trouvée'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de la pharmacie: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour une pharmacie
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $pharmacy = Pharmacy::findOrFail($id);

            if ($request->has('pharmacien_id') && ($request->get('pharmacien_id') === '' || $request->get('pharmacien_id') === '0')) {
                $request->merge(['pharmacien_id' => null]);
            }

            $heures = $this->normalizeHeuresOuverture($request->get('heures_ouverture'));
            if (is_string($heures)) {
                $request->merge(['heures_ouverture' => $heures]);
            }

            $validated = $request->validate(Pharmacy::validationRulesUpdate());

            if (isset($validated['heures_ouverture']) && (is_array($validated['heures_ouverture']) || is_object($validated['heures_ouverture']))) {
                $validated['heures_ouverture'] = json_encode($validated['heures_ouverture']);
            }

            $pharmacy->update($validated);

            // Charger les relations
            $pharmacy->load('pharmacien');

            return response()->json([
                'success' => true,
                'data' => $pharmacy,
                'message' => 'Pharmacie mise à jour avec succès'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Pharmacie non trouvée'
            ], 404);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de la pharmacie: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une pharmacie
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $pharmacy = Pharmacy::findOrFail($id);
            $pharmacy->delete();

            return response()->json([
                'success' => true,
                'message' => 'Pharmacie supprimée avec succès'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Pharmacie non trouvée'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de la pharmacie: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les pharmaciens disponibles
     */
    public function getPharmaciens(): JsonResponse
    {
        try {
            // Récupérer les pharmaciens filtrés par établissement (via le scope global)
            $pharmaciens = Staff::whereIn('role', ['pharmacien', 'pharmacist'])
                ->whereIn('status', ['actif', 'active'])
                ->select('id', 'first_name', 'last_name', 'email', 'phone', 'role', 'status', 'specialization')
                ->orderBy('last_name')
                ->get()
                ->map(function ($staff) {
                    $staff->full_name = $staff->first_name . ' ' . $staff->last_name;
                    return $staff;
                });

            return response()->json([
                'success' => true,
                'data' => $pharmaciens,
                'message' => 'Pharmaciens récupérés avec succès'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des pharmaciens: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les statistiques d'une pharmacie
     */
    public function statistics(int $id): JsonResponse
    {
        try {
            $pharmacy = Pharmacy::findOrFail($id);
            
            $stats = [
                'nb_medicaments' => $pharmacy->nb_medicaments,
                'valeur_stock' => $pharmacy->valeur_stock,
                'medicaments_stock_critique' => $pharmacy->medicaments_stock_critique,
                'medicaments_rupture' => $pharmacy->medicaments_rupture,
                'est_ouvert' => $pharmacy->est_ouvert,
                'statut' => $pharmacy->statut,
                'pharmacien_nom' => $pharmacy->pharmacien_nom,
            ];

            return response()->json([
                'success' => true,
                'data' => $stats,
                'message' => 'Statistiques de la pharmacie récupérées avec succès'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Pharmacie non trouvée'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Activer/Désactiver une pharmacie
     */
    public function toggleStatus(int $id): JsonResponse
    {
        try {
            $pharmacy = Pharmacy::findOrFail($id);
            $pharmacy->actif = !$pharmacy->actif;
            $pharmacy->save();

            $pharmacy->load('pharmacien');

            return response()->json([
                'success' => true,
                'data' => $pharmacy,
                'message' => 'Statut de la pharmacie mis à jour avec succès'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Pharmacie non trouvée'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour du statut: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Assigner un pharmacien à une pharmacie
     */
    public function assignPharmacien(Request $request, int $id): JsonResponse
    {
        try {
            $validated = $request->validate([
                'pharmacien_id' => 'required|exists:staff,id'
            ]);

            $pharmacy = Pharmacy::findOrFail($id);
            $pharmacy->pharmacien_id = $validated['pharmacien_id'];
            $pharmacy->save();

            $pharmacy->load('pharmacien');

            return response()->json([
                'success' => true,
                'data' => $pharmacy,
                'message' => 'Pharmacien assigné avec succès'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Pharmacie ou pharmacien non trouvé'
            ], 404);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'assignation du pharmacien: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les médicaments d'une pharmacie
     */
    public function getMedicines(int $id, Request $request): JsonResponse
    {
        try {
            $pharmacy = Pharmacy::findOrFail($id);
            
            $query = $pharmacy->medicines();

            // Filtrage
            if ($request->has('is_active')) {
                $query->where('is_active', $request->boolean('is_active'));
            }

            if ($request->has('low_stock')) {
                $query->whereRaw('stock_quantity <= min_stock_level');
            }

            if ($request->has('out_of_stock')) {
                $query->where('stock_quantity', 0);
            }

            // Recherche
            if ($request->has('search')) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                      ->orWhere('generic_name', 'LIKE', "%{$search}%")
                      ->orWhere('category', 'LIKE', "%{$search}%");
                });
            }

            // Tri
            $sortBy = $request->get('sort_by', 'name');
            $sortOrder = $request->get('sort_order', 'asc');
            $query->orderBy($sortBy, $sortOrder);

            // Pagination
            $perPage = $request->get('per_page', 15);
            $medicines = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $medicines,
                'message' => 'Médicaments de la pharmacie récupérés avec succès'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Pharmacie non trouvée'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des médicaments: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Normalise les heures d'ouverture en chaîne JSON valide.
     *
     * Accepte un tableau/objet (JSON décodé par Laravel) ou une chaîne JSON
     * et retourne toujours du JSON compact, prêt pour la colonne.
     * Retourne null si la valeur est vide.
     *
     * @param  mixed  $heures
     * @return string|null
     */
    private function normalizeHeuresOuverture($heures): ?string
    {
        if ($heures === null || $heures === '') {
            return null;
        }

        if (is_string($heures)) {
            $decoded = json_decode($heures, true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw ValidationException::withMessages([
                    'heures_ouverture' => 'Les heures d\'ouverture doivent être un JSON valide.',
                ]);
            }
            $heures = $decoded;
        }

        if (!is_array($heures)) {
            throw ValidationException::withMessages([
                'heures_ouverture' => 'Format des heures d\'ouverture invalide.',
            ]);
        }

        $encoded = json_encode($heures, JSON_UNESCAPED_UNICODE);

        if ($encoded === false) {
            throw ValidationException::withMessages([
                'heures_ouverture' => 'Impossible d\'encoder les heures d\'ouverture.',
            ]);
        }

        return $encoded;
    }
}