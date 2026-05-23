<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RegistreEcho;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class RegistreEchoController extends Controller
{
    /**
     * Afficher la liste des entrées du registre Echo
     */
    public function index(Request $request): JsonResponse
    {
        $query = RegistreEcho::query();

        // Recherche par nom, prénom, téléphone
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function($q) use ($search) {
                $q->where('nom', 'LIKE', "%{$search}%")
                  ->orWhere('prenom', 'LIKE', "%{$search}%")
                  ->orWhere('telephone', 'LIKE', "%{$search}%");
            });
        }

        // Filtrage par date
        if ($request->filled('date_debut')) {
            $query->where('date_registre', '>=', $request->get('date_debut'));
        }
        if ($request->filled('date_fin')) {
            $query->where('date_registre', '<=', $request->get('date_fin'));
        }

        // Filtrage par statut RDV
        if ($request->filled('rdv_status')) {
            $status = $request->get('rdv_status');
            
            switch ($status) {
                case 'avec_rdv':
                    $query->whereNotNull('rdv_echo');
                    break;
                case 'sans_rdv':
                    $query->whereNull('rdv_echo');
                    break;
            }
        }

        // Tri
        $sortBy = $request->get('sort_by', 'date_registre');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $registres = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $registres
        ]);
    }

    /**
     * Créer une nouvelle entrée dans le registre Echo
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(RegistreEcho::validationRules());

        try {
            $registre = RegistreEcho::create($validated);

            return response()->json([
                'success' => true,
                'data' => $registre,
                'message' => 'Créé avec succès'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher une entrée spécifique du registre Echo
     */
    public function show($id): JsonResponse
    {
        $registre = RegistreEcho::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $registre
        ]);
    }

    /**
     * Mettre à jour une entrée du registre Echo
     */
    public function update(Request $request, $id): JsonResponse
    {
        $registre = RegistreEcho::findOrFail($id);
        
        $validated = $request->validate(RegistreEcho::validationRulesUpdate());

        // Parser toutes les dates reçues
        $dateFields = ['date_registre', 'rdv_echo', 'ddr', 'dpa_echo'];
        foreach ($dateFields as $field) {
            if (isset($validated[$field]) && !empty($validated[$field])) {
                $validated[$field] = Carbon::parse($validated[$field])->format('Y-m-d');
            }
        }

        try {
            $registre->update($validated);
            $registre->refresh();

            return response()->json([
                'success' => true,
                'data' => $registre,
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
     * Supprimer une entrée du registre Echo
     */
    public function destroy($id): JsonResponse
    {
        $registre = RegistreEcho::findOrFail($id);

        try {
            $registre->delete();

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
     * Obtenir les statistiques du registre Echo
     */
    public function statistiques(): JsonResponse
    {
        try {
            $total = RegistreEcho::count();
            $ceMois = RegistreEcho::whereMonth('date_registre', Carbon::now()->month)
                                ->whereYear('date_registre', Carbon::now()->year)
                                ->count();
            $avecRdv = RegistreEcho::whereNotNull('rdv_echo')->count();
            
            // RDV dans les 7 prochains jours
            $prochainRdv = RegistreEcho::whereNotNull('rdv_echo')
                ->where('rdv_echo', '>', Carbon::today())
                ->where('rdv_echo', '<=', Carbon::now()->addDays(7))
                ->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'ce_mois' => $ceMois,
                    'avec_rdv' => $avecRdv,
                    'prochain_rdv' => $prochainRdv
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage(),
                'data' => [
                    'total' => 0,
                    'ce_mois' => 0,
                    'avec_rdv' => 0,
                    'prochain_rdv' => 0
                ]
            ], 500);
        }
    }

    /**
     * Obtenir les alertes RDV
     */
    public function alertes(): JsonResponse
    {
        try {
            $alertes = RegistreEcho::whereNotNull('rdv_echo')
                ->where('rdv_echo', '>', Carbon::today())
                ->where('rdv_echo', '<=', Carbon::now()->addDays(7))
                ->orderBy('rdv_echo')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $alertes
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des alertes: ' . $e->getMessage(),
                'data' => []
            ], 500);
        }
    }
}
