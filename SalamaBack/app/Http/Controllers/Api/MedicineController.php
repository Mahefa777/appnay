<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Medicine;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class MedicineController extends Controller
{
    // ── Liste avec filtres ────────────────────────────────────────────────
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Medicine::query();

            // Recherche par nom
            if ($request->filled('search')) {
                $query->where(function ($subQuery) use ($request) {
                    $subQuery->where('nom', 'LIKE', '%' . $request->search . '%')
                             ->orWhere('name', 'LIKE', '%' . $request->search . '%');
                });
            }

            // Filtre stock bas
            if ($request->filled('stock_bas') && $request->stock_bas === 'true') {
                $query->whereRaw('(
                    (quantite IS NOT NULL AND quantite <= seuil_alerte)
                    OR (stock_quantity IS NOT NULL AND stock_quantity <= min_stock_level)
                )');
            }

            // Filtre expiré
            if ($request->filled('expire') && $request->expire === 'true') {
                $query->whereRaw('COALESCE(date_expiration, expiry_date) < ?', [now()]);
            }

            // Filtre expire bientôt (30 jours)
            if ($request->filled('expire_bientot') && $request->expire_bientot === 'true') {
                $query->whereRaw('COALESCE(date_expiration, expiry_date) BETWEEN ? AND ?', [now(), now()->addDays(30)]);
            }

            $query->orderByRaw('COALESCE(nom, name)');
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
    public function statistiques(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'total'          => Medicine::count(),
                'stock_bas'      => Medicine::whereRaw('(
                    (quantite IS NOT NULL AND quantite <= seuil_alerte)
                    OR (stock_quantity IS NOT NULL AND stock_quantity <= min_stock_level)
                )')->count(),
                'expires'        => Medicine::whereRaw('COALESCE(date_expiration, expiry_date) < ?', [now()])->count(),
                'expire_bientot' => Medicine::whereRaw('COALESCE(date_expiration, expiry_date) BETWEEN ? AND ?', [now(), now()->addDays(30)])->count(),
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
            $low = Medicine::whereRaw('(
                    (quantite IS NOT NULL AND quantite <= seuil_alerte)
                    OR (stock_quantity IS NOT NULL AND stock_quantity <= min_stock_level)
                )')->get();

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

        $request->validate([
            'operation' => 'required|in:set,add,subtract',
            'stock_quantity' => 'required|integer',
        ]);

        $op = $request->operation;
        $qty = (int) $request->stock_quantity;

        // Normalize underlying fields
        $current = $medicine->quantite ?? $medicine->stock_quantity ?? 0;

        if ($op === 'set') {
            $new = $qty;
        } elseif ($op === 'add') {
            $new = $current + $qty;
        } else { // subtract
            $new = max(0, $current - $qty);
        }

        $medicine->quantite = $new;
        $medicine->stock_quantity = $new;
        $medicine->save();

        return response()->json(['success' => true, 'data' => $medicine->fresh(), 'message' => 'Stock mis à jour']);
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
            if ($request->filled($en) && !$request->filled($fr)) {
                $request->merge([$fr => $request->input($en)]);
            }
        }
    }
}
