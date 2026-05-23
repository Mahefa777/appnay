<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class InventoryController extends Controller
{
    public function index(): JsonResponse
    {
        $inventory = Inventory::all();

        return response()->json([
            'success' => true,
            'data' => $inventory
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'item_name' => 'required|string|max:255',
            'category' => 'required|string|max:255',
            'description' => 'nullable|string',
            'quantity' => 'required|integer|min:0',
            'min_threshold' => 'required|integer|min:0',
            'max_threshold' => 'nullable|integer|min:min_threshold',
            'unit' => 'required|string|max:50',
            'unit_price' => 'nullable|numeric|min:0',
            'supplier' => 'nullable|string|max:255',
            'sku' => 'nullable|string|max:50|unique:inventory,sku',
            'last_restocked' => 'nullable|date',
            'status' => 'sometimes|in:in_stock,low_stock,out_of_stock'
        ]);

        // Auto-determine status based on quantity
        if (!isset($validated['status'])) {
            $validated['status'] = $validated['quantity'] === 0 ? 'out_of_stock' : 
                                  ($validated['quantity'] <= $validated['min_threshold'] ? 'low_stock' : 'in_stock');
        }

        $item = Inventory::create($validated);

        return response()->json([
            'success' => true,
            'data' => $item,
            'message' => 'Article d\'inventaire créé avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $item = Inventory::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $item
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $item = Inventory::findOrFail($id);

        $validated = $request->validate([
            'item_name' => 'sometimes|string|max:255',
            'category' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'quantity' => 'sometimes|integer|min:0',
            'min_threshold' => 'sometimes|integer|min:0',
            'max_threshold' => 'nullable|integer|min:min_threshold',
            'unit' => 'sometimes|string|max:50',
            'unit_price' => 'nullable|numeric|min:0',
            'supplier' => 'nullable|string|max:255',
            'sku' => 'nullable|string|max:50|unique:inventory,sku,' . $id,
            'last_restocked' => 'nullable|date',
            'status' => 'sometimes|in:in_stock,low_stock,out_of_stock'
        ]);

        // Auto-update status if quantity changed
        if (isset($validated['quantity']) && !isset($validated['status'])) {
            $minThreshold = $validated['min_threshold'] ?? $item->min_threshold;
            $validated['status'] = $validated['quantity'] === 0 ? 'out_of_stock' : 
                                  ($validated['quantity'] <= $minThreshold ? 'low_stock' : 'in_stock');
        }

        $item->update($validated);

        return response()->json([
            'success' => true,
            'data' => $item,
            'message' => 'Article d\'inventaire mis à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $item = Inventory::findOrFail($id);
        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Article d\'inventaire supprimé avec succès'
        ]);
    }

    public function lowStock(): JsonResponse
    {
        $lowStockItems = Inventory::whereColumn('quantity', '<=', 'min_threshold')
            ->where('quantity', '>', 0)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $lowStockItems
        ]);
    }

    public function outOfStock(): JsonResponse
    {
        $outOfStockItems = Inventory::where('quantity', 0)->get();

        return response()->json([
            'success' => true,
            'data' => $outOfStockItems
        ]);
    }
}
