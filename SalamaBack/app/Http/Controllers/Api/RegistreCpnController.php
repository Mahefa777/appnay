<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RegistreCpn;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class RegistreCpnController extends Controller
{
    /**
     * Afficher la liste des entrées du registre CPN
     */
    public function index(Request $request): JsonResponse
    {
        $query = RegistreCpn::query();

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
                    $query->whereNotNull('rdv_cpn');
                    break;
                case 'sans_rdv':
                    $query->whereNull('rdv_cpn');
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
     * Créer une nouvelle entrée dans le registre CPN
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(RegistreCpn::validationRules());

        try {
            $registre = RegistreCpn::create($validated);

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
     * Afficher une entrée spécifique du registre CPN
     */
    public function show($id): JsonResponse
    {
        $registre = RegistreCpn::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $registre
        ]);
    }

    /**
     * Mettre à jour une entrée du registre CPN
     */
    public function update(Request $request, $id): JsonResponse
    {
        $registre = RegistreCpn::findOrFail($id);
        
        $validated = $request->validate(RegistreCpn::validationRulesUpdate());

        // Parser toutes les dates reçues
        $dateFields = ['date_registre', 'rdv_cpn', 'ddr', 'dpa'];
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
     * Supprimer une entrée du registre CPN
     */
    public function destroy($id): JsonResponse
    {
        $registre = RegistreCpn::findOrFail($id);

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
     * Obtenir les statistiques du registre CPN
     */
    public function statistiques(): JsonResponse
    {
        try {
            $total = RegistreCpn::count();
            $ceMois = RegistreCpn::whereMonth('date_registre', Carbon::now()->month)
                                ->whereYear('date_registre', Carbon::now()->year)
                                ->count();
            $avecRdv = RegistreCpn::whereNotNull('rdv_cpn')->count();
            
            // RDV dans les 7 prochains jours
            $prochainRdv = RegistreCpn::whereNotNull('rdv_cpn')
                ->where('rdv_cpn', '>', Carbon::today())
                ->where('rdv_cpn', '<=', Carbon::now()->addDays(7))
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
            $alertes = RegistreCpn::whereNotNull('rdv_cpn')
                ->where('rdv_cpn', '>', Carbon::today())
                ->where('rdv_cpn', '<=', Carbon::now()->addDays(7))
                ->orderBy('rdv_cpn')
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
