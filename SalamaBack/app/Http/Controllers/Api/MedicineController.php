<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Medicine;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;
use Illuminate\Support\Facades\Validator;

class MedicineController extends Controller
{
    // ── Liste avec filtres ────────────────────────────────────────────────
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Medicine::query();

            // ── Isolation par établissement ──
            $personnel = auth()->user() ?? $request->user();
            if ($personnel && !empty($personnel->etablissement_id)) {
                $query->where('etablissement_id', $personnel->etablissement_id);
            }

            // Recherche par nom
            if ($request->filled('search')) {
                $query->where(function ($subQuery) use ($request) {
                    $subQuery->where('nom', 'LIKE', '%' . $request->search . '%')
                             ->orWhere('name', 'LIKE', '%' . $request->search . '%');
                });
            }

            // Filtre stock bas
            if ($request->filled('stock_bas') && $request->stock_bas === 'true') {
                $query->whereRaw('COALESCE(quantite, stock_quantity, 0) <= COALESCE(seuil_alerte, min_stock_level, 0)');
            }

            // Filtre expiré
            if ($request->filled('expire') && $request->expire === 'true') {
                $query->whereRaw('COALESCE(date_expiration, expiry_date) < ?', [now()]);
            }

            // Filtre expire bientôt (30 jours)
            if ($request->filled('expire_bientot') && $request->expire_bientot === 'true') {
                $query->whereRaw('COALESCE(date_expiration, expiry_date) BETWEEN ? AND ?', [now(), now()->addDays(30)]);
            }

            // Tri personnalisé
            $allowedSortFields = ['nom', 'prix', 'quantite', 'seuil_alerte', 'date_expiration', 'created_at', 'updated_at'];
            $sortBy = in_array($request->get('sort_by'), $allowedSortFields) ? $request->get('sort_by') : null;
            $sortOrder = $request->get('sort_order', 'asc') === 'desc' ? 'desc' : 'asc';

            if ($sortBy === 'nom') {
                $query->orderByRaw('COALESCE(nom, name) ' . $sortOrder);
            } elseif ($sortBy) {
                $query->orderBy($sortBy, $sortOrder);
            } else {
                $query->orderByRaw('COALESCE(nom, name)');
            }
            $perPage = $request->get('per_page', 15);
            $data    = $query->paginate($perPage);

            return response()->json(['success' => true, 'data' => $data]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur : ' . $e->getMessage()
            ], 500);
        }
    }

    // ── Créer ────────────────────────────────────────────────────────────
    public function store(Request $request): JsonResponse
    {
        $this->normalizeMedicineRequest($request);
        $validated = $request->validate(Medicine::validationRules());

        if (!empty($validated['date_expiration'])) {
            $validated['date_expiration'] = Carbon::parse($validated['date_expiration'])->format('Y-m-d');
        }

        $medicine = Medicine::create($validated);

        return response()->json([
            'success' => true,
            'data'    => $medicine,
            'message' => 'Médicament créé avec succès'
        ], 201);
    }

    // ── Voir ─────────────────────────────────────────────────────────────
    public function show($id): JsonResponse
    {
        $medicine = Medicine::findOrFail($id);
        return response()->json(['success' => true, 'data' => $medicine]);
    }

    // ── Modifier ─────────────────────────────────────────────────────────
    public function update(Request $request, $id): JsonResponse
    {
        $medicine  = Medicine::findOrFail($id);
        $this->normalizeMedicineRequest($request);
        $validated = $request->validate(Medicine::validationRulesUpdate());

        if (!empty($validated['date_expiration'])) {
            $validated['date_expiration'] = Carbon::parse($validated['date_expiration'])->format('Y-m-d');
        }

        $medicine->update($validated);

        return response()->json([
            'success' => true,
            'data'    => $medicine->fresh(),
            'message' => 'Médicament modifié avec succès'
        ]);
    }

    // ── Supprimer ────────────────────────────────────────────────────────
    public function destroy($id): JsonResponse
    {
        Medicine::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Médicament supprimé avec succès']);
    }

    // ── Statistiques ─────────────────────────────────────────────────────
    public function statistiques(Request $request): JsonResponse
    {
        $personnel = auth()->user() ?? $request->user();
        $etabId = $personnel?->etablissement_id;
        $base = Medicine::query();
        if ($etabId) $base->where('etablissement_id', $etabId);

        return response()->json([
            'success' => true,
            'data' => [
                'total'          => (clone $base)->count(),
                'stock_bas'      => (clone $base)->whereRaw('COALESCE(quantite, stock_quantity, 0) <= COALESCE(seuil_alerte, min_stock_level, 0)')->count(),
                'expires'        => (clone $base)->whereRaw('COALESCE(date_expiration, expiry_date) < ?', [now()])->count(),
                'expire_bientot' => (clone $base)->whereRaw('COALESCE(date_expiration, expiry_date) BETWEEN ? AND ?', [now(), now()->addDays(30)])->count(),
            ]
        ]);
    }

    // ── Catégories disponibles (pour l'UI) ─────────────────────────────
    public function categories(): JsonResponse
    {
        try {
            $categories = Medicine::query()
                ->selectRaw("COALESCE(category, '') as category")
                ->whereNotNull('category')
                ->distinct()
                ->orderBy('category')
                ->pluck('category')
                ->filter()
                ->values();

            return response()->json(['success' => true, 'data' => $categories]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage(), 'data' => []], 500);
        }
    }

    // ── Alertes de stock (low/out/expiring/expired) ────────────────────
    public function stockAlerts(): JsonResponse
    {
        try {
            $low = Medicine::whereRaw('COALESCE(quantite, stock_quantity, 0) > 0')
                ->whereRaw('COALESCE(quantite, stock_quantity, 0) <= COALESCE(seuil_alerte, min_stock_level, 0)')
                ->get();

            $out = Medicine::whereRaw('COALESCE(quantite, stock_quantity, 0) = 0')->get();

            $expiring = Medicine::whereRaw('COALESCE(date_expiration, expiry_date) BETWEEN ? AND ?', [now(), now()->addDays(30)])->get();

            $expired = Medicine::whereRaw('COALESCE(date_expiration, expiry_date) < ?', [now()])->get();

            return response()->json([
                'success' => true,
                'data' => [
                    'low_stock' => $low,
                    'out_of_stock' => $out,
                    'expiring_soon' => $expiring,
                    'expired' => $expired,
                    'low_stock_count' => $low->count(),
                    'out_of_stock_count' => $out->count(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage(), 'data' => []], 500);
        }
    }

    // ── Mettre à jour le stock via API (/medicines/{id}/stock) ─────────
    public function updateStock(Request $request, $id): JsonResponse
    {
        $medicine = Medicine::findOrFail($id);

        $this->normalizeMedicineRequest($request);

        $request->validate([
            'operation'      => 'required|in:set,add,subtract',
            'quantite'       => 'required|integer',
            'stock_quantity' => 'nullable|integer',
            'motif'          => 'nullable|string|max:500',
        ]);

        $op      = $request->operation;
        $qty     = (int) $request->quantite;
        $current = (int) ($medicine->quantite ?? $medicine->stock_quantity ?? 0);

        if ($op === 'set') {
            $new = $qty;
        } elseif ($op === 'add') {
            $new = $current + $qty;
        } else {
            $new = max(0, $current - $qty);
        }

        $diff = $new - $current;
        $type = $diff > 0 ? 'entree' : ($diff < 0 ? 'sortie' : 'ajustement');

        $medicine->quantite = $new;
        $medicine->stock_quantity = $new;
        $medicine->save();

        StockMovement::create([
            'medicine_id' => $medicine->id,
            'type' => $type,
            'quantite' => abs($diff),
            'stock_avant' => $current,
            'stock_apres' => $new,
            'motif' => $request->motif,
            'personnel_id' => $request->user()?->id,
            'etablissement_id' => $request->user()?->etablissement_id ?? $medicine->etablissement_id,
        ]);

        return response()->json(['success' => true, 'data' => $medicine->fresh(), 'message' => 'Stock mis à jour']);
    }

    // ── Historique des mouvements d'un médicament ────────────────────────
    public function stockMovements($id): JsonResponse
    {
        try {
            $medicine = Medicine::findOrFail($id);
            $movements = $medicine->stockMovements()
                ->with('personnel')
                ->orderBy('created_at', 'desc')
                ->paginate(20);

            return response()->json(['success' => true, 'data' => $movements]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    // ── Historique GLOBAL des mouvements (tous médicaments) ─────────────
    // Liste complète paginée avec filtres + totaux, pour l'UI d'audit.
    public function allStockMovements(Request $request): JsonResponse
    {
        try {
            $query = StockMovement::query()
                ->with([
                    'medicine:id,nom,name,unite_vente',
                    'personnel:id,nom,prenom,poste',
                ]);

            // Recherche sur le motif, le médicament ou le personnel
            if ($request->filled('search')) {
                $search = trim((string) $request->input('search'));
                $query->where(function ($sub) use ($search) {
                    $sub->where('motif', 'LIKE', "%{$search}%")
                        ->orWhere('type', 'LIKE', "%{$search}%")
                        ->orWhereHas('medicine', function ($mq) use ($search) {
                            $mq->where('nom', 'LIKE', "%{$search}%")
                               ->orWhere('name', 'LIKE', "%{$search}%");
                        })
                        ->orWhereHas('personnel', function ($pq) use ($search) {
                            $pq->where('nom', 'LIKE', "%{$search}%")
                               ->orWhere('prenom', 'LIKE', "%{$search}%");
                        });
                });
            }

            // Filtre par acte (type de mouvement)
            if ($request->filled('type') && $request->type !== 'tous') {
                $query->where('type', $request->type);
            }

            // Filtre par médicament
            if ($request->filled('medicine_id')) {
                $query->where('medicine_id', $request->medicine_id);
            }

            // Filtre par personnel
            if ($request->filled('personnel_id')) {
                $query->where('personnel_id', $request->personnel_id);
            }

            // Filtre période (date_from / date_to inclusifs)
            if ($request->filled('date_from')) {
                $query->where('created_at', '>=', Carbon::parse($request->date_from)->startOfDay());
            }
            if ($request->filled('date_to')) {
                $query->where('created_at', '<=', Carbon::parse($request->date_to)->endOfDay());
            }

            // Totaux calculés sur TOUT le périmètre filtré (pas seulement la page)
            $stats = [
                'total'      => (clone $query)->count(),
                'entrees'    => (clone $query)->where('type', 'entree')->count(),
                'sorties'    => (clone $query)->where('type', 'sortie')->count(),
                'autres'     => (clone $query)->whereNotIn('type', ['entree', 'sortie'])->count(),
                'qte_entree' => (int) (clone $query)->where('type', 'entree')->sum('quantite'),
                'qte_sortie' => (int) (clone $query)->where('type', 'sortie')->sum('quantite'),
                'medicines'  => (clone $query)->distinct()->count('medicine_id'),
                'personnes'  => (clone $query)->whereNotNull('personnel_id')->distinct()->count('personnel_id'),
            ];

            if ($request->boolean('all') || $request->get('all') == '1' || $request->get('per_page') == -1) {
                $perPage = max(1, $stats['total']);
            } else {
                $perPage = min(200, max(5, (int) $request->get('per_page', 25)));
            }
            $movements  = $query->orderByDesc('created_at')->orderByDesc('id')->paginate($perPage);

            // Mise en forme : date + heure séparées, acte, personnel, variation
            $movements->getCollection()->transform(function ($m) {
                $dt = $m->created_at ? Carbon::parse($m->created_at) : null;

                return [
                    'id'           => $m->id,
                    'date'         => $dt ? $dt->format('Y-m-d') : null,
                    'heure'        => $dt ? $dt->format('H:i') : null,
                    'date_heure'   => $dt ? $dt->format('Y-m-d H:i:s') : null,
                    'medicine_id'  => $m->medicine_id,
                    'medicine'     => $m->medicine?->nom ?? 'Médicament supprimé',
                    'unite_vente'  => $m->medicine?->unite_vente ?? 'pieces',
                    'type'         => $m->type,
                    'type_libelle' => $m->type_libelle,
                    'quantite'     => (int) $m->quantite,
                    'stock_avant'  => (int) $m->stock_avant,
                    'stock_apres'  => (int) $m->stock_apres,
                    'variation'    => (int) $m->stock_apres - (int) $m->stock_avant,
                    'motif'        => $m->motif,
                    'reference_type' => $m->reference_type,
                    'reference_id' => $m->reference_id,
                    'personnel'    => $m->personnel ? [
                        'id'            => $m->personnel->id,
                        'nom'           => $m->personnel->nom,
                        'prenom'        => $m->personnel->prenom,
                        'nom_complet'   => trim(($m->personnel->prenom ?? '') . ' ' . ($m->personnel->nom ?? '')),
                        'poste'         => $m->personnel->poste,
                        'poste_libelle' => $m->personnel->poste_libelle,
                    ] : null,
                    'personnel_libelle' => $m->personnel?->nom_complet ?? 'Système',
                ];
            });

            return response()->json([
                'success' => true,
                'data'    => $movements,
                'stats'   => $stats,
                'types'   => StockMovement::TYPES,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur : ' . $e->getMessage(),
                'data'    => null,
                'stats'   => null,
            ], 500);
        }
    }

    // ── Normalize request fields to support both French and English payloads
    protected function normalizeMedicineRequest(Request $request): void
    {
        $map = [
            'name' => 'nom',
            'price' => 'prix',
            'stock_quantity' => 'quantite',
            'min_stock_level' => 'seuil_alerte',
            'expiry_date' => 'date_expiration',
        ];

        foreach ($map as $en => $fr) {
            if ($request->has($en) && !$request->has($fr)) {
                $request->merge([$fr => $request->input($en)]);
            } elseif ($request->has($fr) && !$request->has($en)) {
                $request->merge([$en => $request->input($fr)]);
            }
        }
    }

    // ── Validation en temps réel pour l'UI (existe, règles, stock) ───────
    public function validateFields(Request $request): JsonResponse
    {
        $this->normalizeMedicineRequest($request);

        $data  = $request->all();
        $rules = Medicine::validationRules();

        // Make rules optional for realtime checks: drop 'required' when field not present
        $adjusted = [];
        foreach ($rules as $field => $rule) {
            if (!$request->filled($field)) {
                $parts = is_array($rule) ? $rule : explode('|', $rule);
                $parts = array_filter($parts, function ($p) {
                    return trim($p) !== 'required' && strpos($p, 'required') === false;
                });
                $adjusted[$field] = implode('|', $parts);
            } else {
                $adjusted[$field] = $rule;
            }
        }

        $validator = Validator::make($data, $adjusted);

        $result = [
            'valid' => !$validator->fails(),
            'errors' => $validator->errors()->toArray(),
            'checks' => []
        ];

        // Existence check by name/nom within same etablissement (if provided)
        $name = $request->input('nom') ?? $request->input('name');
        $etab = $request->input('etablissement_id', 1);
        if ($name) {
            $existsQuery = Medicine::where('etablissement_id', $etab)
                ->where(function ($q) use ($name) {
                    $q->where('nom', $name)
                      ->orWhere('name', $name);
                });
            if ($request->filled('id')) {
                $existsQuery->where('id', '!=', $request->input('id'));
            }
            $exists = $existsQuery->exists();
            $result['checks']['exists'] = $exists;
            if ($exists) {
                $result['valid'] = false;
                $result['errors']['nom'] = ["Un médicament avec ce nom existe déjà dans ce centre."];
            }
        }

        // Stock availability check: client can pass 'required_quantity' and either 'id' or name
        if ($request->filled('required_quantity')) {
            $required = (int) $request->input('required_quantity');
            $medicine = null;
            if ($request->filled('id')) {
                $medicine = Medicine::find($request->input('id'));
            } elseif ($name) {
                $medicine = Medicine::where('etablissement_id', $etab)
                    ->where(function ($q) use ($name) {
                        $q->where('nom', $name)->orWhere('name', $name);
                    })->first();
            }

            if ($medicine) {
                $available = $medicine->quantite ?? 0;
                $ok = $available >= $required;
                $result['checks']['stock_ok'] = $ok;
                $result['checks']['available_quantity'] = $available;
                if (!$ok) {
                    $result['valid'] = false;
                    $result['errors']['required_quantity'] = ["Stock insuffisant (disponible: {$available})."];
                }
            } else {
                $result['checks']['stock_ok'] = false;
                $result['errors']['required_quantity'] = ["Médicament introuvable pour vérifier le stock."];
                $result['valid'] = false;
            }
        }

        return response()->json(['success' => true, 'data' => $result]);
    }
}
