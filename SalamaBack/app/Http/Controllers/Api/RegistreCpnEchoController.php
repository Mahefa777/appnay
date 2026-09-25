<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RegistreCpnEcho;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class RegistreCpnEchoController extends Controller
{
    /**
     * Afficher la liste des entrées du registre CPN/Echo
     */
    public function index(Request $request): JsonResponse
    {
        $query = RegistreCpnEcho::with('patient');

        // ── Isolation par établissement ──
        $personnel = auth()->user() ?? $request->user();
        if ($personnel && !empty($personnel->etablissement_id)) {
            $query->where('etablissement_id', $personnel->etablissement_id);
        }

        // Recherche par nom/prénom
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function($q) use ($search) {
                $q->where('nom', 'LIKE', "%{$search}%")
                  ->orWhere('prenom', 'LIKE', "%{$search}%");
            });
        }

        // Filtrage par date
        if ($request->filled('date_debut')) {
            $query->where('date_registre', '>=', $request->get('date_debut'));
        }
        if ($request->filled('date_fin')) {
            $query->where('date_registre', '<=', $request->get('date_fin'));
        }

        // Filtrage par statut RDV CPN
        if ($request->filled('rdv_status')) {
            $status = $request->get('rdv_status');
            $today = Carbon::today();
            
            switch ($status) {
                case 'en_retard':
                    $query->whereNotNull('rdv_cpn')->where('rdv_cpn', '<', $today);
                    break;
                case 'aujourdhui':
                    $query->whereNotNull('rdv_cpn')->whereDate('rdv_cpn', $today);
                    break;
                case 'bientot':
                    $query->whereNotNull('rdv_cpn')
                          ->where('rdv_cpn', '>', $today)
                          ->where('rdv_cpn', '<=', $today->copy()->addDays(3));
                    break;
                case 'a_venir':
                    $query->whereNotNull('rdv_cpn')->where('rdv_cpn', '>', $today->copy()->addDays(3));
                    break;
                case 'non_planifie':
                    $query->whereNull('rdv_cpn');
                    break;
                case 'avec_rdv':
                    $query->whereNotNull('rdv_cpn')->orWhereNotNull('rdv_echo');
                    break;
                case 'sans_rdv':
                    $query->whereNull('rdv_cpn')->whereNull('rdv_echo');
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

        // Ajouter les statuts RDV calculés à chaque entrée
        $registres->getCollection()->transform(function ($registre) {
            $registre->rdv_cpn_status = $registre->rdv_cpn_status;
            $registre->rdv_echo_status = $registre->rdv_echo_status;
            return $registre;
        });

        return response()->json([
            'success' => true,
            'data' => $registres
        ]);
    }

    /**
     * Créer une nouvelle entrée dans le registre CPN/Echo
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(RegistreCpnEcho::validationRules());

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
            $registre = RegistreCpnEcho::create($validated);

            // Charger les données fraîchement créées
            $registre->refresh();
            
            // Ajouter les statuts RDV calculés
            $registre->rdv_cpn_status = $registre->rdv_cpn_status;
            $registre->rdv_echo_status = $registre->rdv_echo_status;

            return response()->json([
                'success' => true,
                'data' => $registre,
                'message' => 'Entrée ajoutée avec succès au registre CPN/Echo'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'ajout de l\'entrée: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher une entrée spécifique du registre CPN/Echo
     */
    public function show($id): JsonResponse
    {
        $registre = RegistreCpnEcho::with('patient')->findOrFail($id);
        
        // Ajouter les statuts RDV calculés
        $registre->rdv_cpn_status = $registre->rdv_cpn_status;
        $registre->rdv_echo_status = $registre->rdv_echo_status;

        return response()->json([
            'success' => true,
            'data' => $registre
        ]);
    }

    /**
     * Mettre à jour une entrée du registre CPN/Echo
     */
    public function update(Request $request, $id): JsonResponse
    {
        $registre = RegistreCpnEcho::findOrFail($id);
        
        $validated = $request->validate(RegistreCpnEcho::validationRulesUpdate());

        if (!isset($validated['type']) || empty($validated['type'])) {
            $validated['type'] = $registre->type ?? ($request->get('rdv_echo') ? 'Échographie' : 'CPN');
        }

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
            
            // Ajouter les statuts RDV calculés
            $registre->rdv_cpn_status = $registre->rdv_cpn_status;
            $registre->rdv_echo_status = $registre->rdv_echo_status;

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
     * Supprimer une entrée du registre CPN/Echo
     */
    public function destroy($id): JsonResponse
    {
        $registre = RegistreCpnEcho::findOrFail($id);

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
     * Obtenir les statistiques du registre CPN/Echo
     */
    public function statistiques(Request $request): JsonResponse
    {
        try {
            $personnel = auth()->user() ?? $request->user();
            $etabId = $personnel?->etablissement_id;

            $base = RegistreCpnEcho::query();
            if ($etabId) $base->where('etablissement_id', $etabId);

            $total = (clone $base)->count();
            $rdvCpnAujourdHui = (clone $base)->whereNotNull('rdv_cpn')->whereDate('rdv_cpn', Carbon::today())->count();
            $rdvCpnAvenir = (clone $base)->whereNotNull('rdv_cpn')->where('rdv_cpn', '>', Carbon::today())->where('rdv_cpn', '<=', Carbon::now()->addDays(7))->count();
            $rdvCpnEnRetard = (clone $base)->whereNotNull('rdv_cpn')->where('rdv_cpn', '<', Carbon::today())->count();
            $rdvEchoAujourdHui = (clone $base)->whereNotNull('rdv_echo')->whereDate('rdv_echo', Carbon::today())->count();
            $rdvEchoAvenir = (clone $base)->whereNotNull('rdv_echo')->where('rdv_echo', '>', Carbon::today())->where('rdv_echo', '<=', Carbon::now()->addDays(7))->count();
            $rdvEchoEnRetard = (clone $base)->whereNotNull('rdv_echo')->where('rdv_echo', '<', Carbon::today())->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'cpn' => [
                        'rdv_aujourdhui' => $rdvCpnAujourdHui,
                        'rdv_avenir' => $rdvCpnAvenir,
                        'rdv_en_retard' => $rdvCpnEnRetard,
                    ],
                    'echo' => [
                        'rdv_aujourdhui' => $rdvEchoAujourdHui,
                        'rdv_avenir' => $rdvEchoAvenir,
                        'rdv_en_retard' => $rdvEchoEnRetard,
                    ],
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques: ' . $e->getMessage(),
                'data' => [
                    'total' => 0,
                    'cpn' => [
                        'rdv_aujourdhui' => 0,
                        'rdv_avenir' => 0,
                        'rdv_en_retard' => 0,
                    ],
                    'echo' => [
                        'rdv_aujourdhui' => 0,
                        'rdv_avenir' => 0,
                        'rdv_en_retard' => 0,
                    ],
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

            $rdvCpnAujourdHui = RegistreCpnEcho::whereNotNull('rdv_cpn')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereDate('rdv_cpn', Carbon::today())->orderBy('rdv_cpn')->get();

            $rdvCpnBientot = RegistreCpnEcho::whereNotNull('rdv_cpn')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where('rdv_cpn', '>', Carbon::today())
                ->where('rdv_cpn', '<=', Carbon::now()->addDays(3))
                ->orderBy('rdv_cpn')->get();

            $rdvCpnEnRetard = RegistreCpnEcho::whereNotNull('rdv_cpn')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where('rdv_cpn', '<', Carbon::today())->orderBy('rdv_cpn', 'desc')->get();

            $rdvEchoAujourdHui = RegistreCpnEcho::whereNotNull('rdv_echo')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->whereDate('rdv_echo', Carbon::today())->orderBy('rdv_echo')->get();

            $rdvEchoBientot = RegistreCpnEcho::whereNotNull('rdv_echo')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where('rdv_echo', '>', Carbon::today())
                ->where('rdv_echo', '<=', Carbon::now()->addDays(3))
                ->orderBy('rdv_echo')->get();

            $rdvEchoEnRetard = RegistreCpnEcho::whereNotNull('rdv_echo')
                ->when($etabId, fn($q) => $q->where('etablissement_id', $etabId))
                ->where('rdv_echo', '<', Carbon::today())->orderBy('rdv_echo', 'desc')->get();

            return response()->json([
                'success' => true,
                'data' => [
                    'cpn' => [
                        'rdv_aujourdhui' => $rdvCpnAujourdHui,
                        'rdv_bientot' => $rdvCpnBientot,
                        'rdv_en_retard' => $rdvCpnEnRetard,
                    ],
                    'echo' => [
                        'rdv_aujourdhui' => $rdvEchoAujourdHui,
                        'rdv_bientot' => $rdvEchoBientot,
                        'rdv_en_retard' => $rdvEchoEnRetard,
                    ],
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des alertes: ' . $e->getMessage(),
                'data' => [
                    'cpn' => [
                        'rdv_aujourdhui' => collect(),
                        'rdv_bientot' => collect(),
                        'rdv_en_retard' => collect(),
                    ],
                    'echo' => [
                        'rdv_aujourdhui' => collect(),
                        'rdv_bientot' => collect(),
                        'rdv_en_retard' => collect(),
                    ],
                ]
            ], 500);
        }
    }
}
