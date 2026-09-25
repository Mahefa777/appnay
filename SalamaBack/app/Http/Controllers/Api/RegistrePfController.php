<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RegistrePf;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class RegistrePfController extends Controller
{
    /**
     * Afficher la liste des entrées du registre PF
     */
    public function index(Request $request): JsonResponse
    {
        $query = RegistrePf::with('patient');

        // ── Isolation par établissement ──
        $personnel = auth()->user() ?? $request->user();
        if ($personnel && !empty($personnel->etablissement_id)) {
            $query->where('etablissement_id', $personnel->etablissement_id);
        }

        // Recherche par nom/prénom
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where('nom_et_prenom', 'LIKE', "%{$search}%");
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
            $today = Carbon::today();
            
            switch ($status) {
                case 'en_retard':
                    $query->whereNotNull('rdv')->where('rdv', '<', $today);
                    break;
                case 'aujourdhui':
                    $query->whereNotNull('rdv')->whereDate('rdv', $today);
                    break;
                case 'bientot':
                    $query->whereNotNull('rdv')
                          ->where('rdv', '>', $today)
                          ->where('rdv', '<=', $today->copy()->addDays(3));
                    break;
                case 'a_venir':
                    $query->whereNotNull('rdv')->where('rdv', '>', $today->copy()->addDays(3));
                    break;
                case 'non_planifie':
                    $query->whereNull('rdv');
                    break;
            }
        }

        // Tri
        $sortBy = $request->get('sort_by', 'date_registre');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = min((int) $request->get('per_page', 15), 100);
        $registres = $query->paginate($perPage);

        // Ajouter le statut RDV calculé à chaque entrée
        $registres->getCollection()->transform(function ($registre) {
            $registre->rdv_status = $registre->rdv_status;
            return $registre;
        });

        return response()->json([
            'success' => true,
            'data' => $registres
        ]);
    }

    /**
     * Créer une nouvelle entrée dans le registre PF
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(RegistrePf::validationRules());

        // Ajouter automatiquement la date du registre si non fournie
        if (!isset($validated['date_registre']) || empty($validated['date_registre'])) {
            $validated['date_registre'] = Carbon::today()->format('Y-m-d');
        }

        // Déterminer et affecter l'etablissement_id
        if (empty($validated['etablissement_id'])) {
            $etabId = $request->header('X-Etablissement-Id') ?? $request->header('X-Etablissement');
            if (!$etabId && auth()->check() && auth()->user()->etablissement_id) {
                $etabId = auth()->user()->etablissement_id;
            }
            $validated['etablissement_id'] = $etabId ?? 1;
        }

        try {
            $registre = RegistrePf::create($validated);

            // Charger les données fraîchement créées
            $registre->refresh();
            
            // Ajouter le statut RDV calculé
            $registre->rdv_status = $registre->rdv_status;

            return response()->json([
                'success' => true,
                'data' => $registre,
                'message' => 'Entrée ajoutée avec succès au registre PF'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'ajout de l\'entrée: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher une entrée spécifique du registre PF
     */
    public function show($id): JsonResponse
    {
        $registre = RegistrePf::with('patient')->findOrFail($id);
        
        // Ajouter le statut RDV calculé
        $registre->rdv_status = $registre->rdv_status;

        return response()->json([
            'success' => true,
            'data' => $registre
        ]);
    }

    /**
     * Mettre à jour une entrée du registre PF
     */
    public function update(Request $request, $id): JsonResponse
    {
        $registre = RegistrePf::findOrFail($id);
        
        $validated = $request->validate(RegistrePf::validationRulesUpdate());

        // Déterminer et affecter l'etablissement_id si fourni
        if (empty($validated['etablissement_id'])) {
            $etabId = $request->header('X-Etablissement-Id') ?? $request->header('X-Etablissement');
            if (!$etabId && auth()->check() && auth()->user()->etablissement_id) {
                $etabId = auth()->user()->etablissement_id;
            }
            $validated['etablissement_id'] = $etabId ?? 1;
        }

        try {
            $registre->update($validated);
            $registre->refresh();
            
            // Ajouter le statut RDV calculé
            $registre->rdv_status = $registre->rdv_status;

            return response()->json([
                'success' => true,
                'data' => $registre,
                'message' => 'Entrée mise à jour avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une entrée du registre PF
     */
    public function destroy($id): JsonResponse
    {
        $registre = RegistrePf::findOrFail($id);

        try {
            $registre->delete();

            return response()->json([
                'success' => true,
                'message' => 'Entrée supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les statistiques du registre PF
     */
    public function statistiques(Request $request): JsonResponse
    {
        try {
            $personnel = auth()->user() ?? $request->user();
            $etabId = $personnel?->etablissement_id;

            $base = RegistrePf::query();
            if ($etabId) $base->where('etablissement_id', $etabId);

            $total = (clone $base)->count();
            $rdvAujourdHui = (clone $base)->whereNotNull('rdv')->whereDate('rdv', Carbon::today())->count();
            
            // RDV dans les 7 prochains jours
            $rdvAvenir = (clone $base)->whereNotNull('rdv')
                ->where('rdv', '>', Carbon::today())
                ->where('rdv', '<=', Carbon::now()->addDays(7))
                ->count();

            $rdvEnRetard = (clone $base)->whereNotNull('rdv')
                ->where('rdv', '<', Carbon::today())
                ->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'rdv_aujourdhui' => $rdvAujourdHui,
                    'rdv_avenir' => $rdvAvenir,
                    'rdv_en_retard' => $rdvEnRetard,
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage(),
                'data' => [
                    'total' => 0,
                    'rdv_aujourdhui' => 0,
                    'rdv_avenir' => 0,
                    'rdv_en_retard' => 0,
                ]
            ], 500);
        }
    }

    /**
     * Obtenir les alertes RDV
     */
    public function alertes(Request $request): JsonResponse
    {
        try {
            $personnel = auth()->user() ?? $request->user();
            $etabId = $personnel?->etablissement_id;

            $rdvAujourdHui = RegistrePf::whereNotNull('rdv')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereDate('rdv', Carbon::today())
                ->orderBy('rdv')
                ->take(50)
                ->get();

            // RDV dans les 3 prochains jours
            $rdvBientot = RegistrePf::whereNotNull('rdv')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where('rdv', '>', Carbon::today())
                ->where('rdv', '<=', Carbon::now()->addDays(3))
                ->orderBy('rdv')->take(50)->get();

            $rdvEnRetard = RegistrePf::whereNotNull('rdv')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where('rdv', '<', Carbon::today())
                ->orderBy('rdv', 'desc')->take(50)->get();

            return response()->json([
                'success' => true,
                'data' => [
                    'rdv_aujourdhui' => $rdvAujourdHui,
                    'rdv_bientot' => $rdvBientot,
                    'rdv_en_retard' => $rdvEnRetard,
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des alertes: ' . $e->getMessage(),
                'data' => [
                    'rdv_aujourdhui' => collect(),
                    'rdv_bientot' => collect(),
                    'rdv_en_retard' => collect(),
                ]
            ], 500);
        }
    }

    /**
     * Exporter les données en format CSV
     */
    public function export(Request $request): JsonResponse
    {
        $query = RegistrePf::query();

        // ── Isolation par établissement ──
        $personnel = auth()->user() ?? $request->user();
        if ($personnel && !empty($personnel->etablissement_id)) {
            $query->where('etablissement_id', $personnel->etablissement_id);
        }

        // Appliquer les mêmes filtres que pour index()
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where('nom_et_prenom', 'LIKE', "%{$search}%");
        }

        if ($request->filled('date_debut')) {
            $query->where('date_registre', '>=', $request->get('date_debut'));
        }
        if ($request->filled('date_fin')) {
            $query->where('date_registre', '<=', $request->get('date_fin'));
        }

        $query->orderBy('date_registre', 'desc');
        $registres = $query->take(5000)->get();

        // Préparer les données pour l'export
        $exportData = $registres->map(function ($registre) {
            return [
                'Date Registre' => $registre->date_registre_formatee,
                'Nom et Prénom' => $registre->nom_et_prenom,
                'Âge' => $registre->age,
                'ADD / Tel / Prof' => $registre->add_tel_prof,
                'Produit / DDR' => $registre->produit_ddr,
                'DDR %' => $registre->ddr_pourcent,
                'RDV' => $registre->rdv_formate,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $exportData,
            'filename' => 'registre_pf_' . Carbon::now()->format('Y-m-d') . '.csv'
        ]);
    }
}
