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
                $query->where('nom', 'LIKE', '%' . $request->search . '%');
            }

            // Filtre stock bas
            if ($request->filled('stock_bas') && $request->stock_bas === 'true') {
                $query->whereRaw('quantite <= seuil_alerte');
            }

            // Filtre expiré
            if ($request->filled('expire') && $request->expire === 'true') {
                $query->where('date_expiration', '<', now());
            }

            // Filtre expire bientôt (30 jours)
            if ($request->filled('expire_bientot') && $request->expire_bientot === 'true') {
                $query->whereBetween('date_expiration', [now(), now()->addDays(30)]);
            }

            $query->orderBy('nom');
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
                'stock_bas'      => Medicine::whereRaw('quantite <= seuil_alerte')->count(),
                'expires'        => Medicine::where('date_expiration', '<', now())->count(),
                'expire_bientot' => Medicine::whereBetween('date_expiration', [now(), now()->addDays(30)])->count(),
            ]
        ]);
    }
}
