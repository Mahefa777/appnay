<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SupplierController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Supplier::query();
            if ($request->filled('search')) {
                $s = $request->search;
                $query->where(function ($q) use ($s) {
                    $q->where('nom', 'LIKE', "%{$s}%")
                      ->orWhere('contact', 'LIKE', "%{$s}%")
                      ->orWhere('email', 'LIKE', "%{$s}%");
                });
            }
            $perPage = $request->get('per_page', 15);
            return response()->json(['success' => true, 'data' => $query->paginate($perPage)]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(Supplier::validationRules());
        $validated['etablissement_id'] = $request->user()?->etablissement_id ?? 1;
        $supplier = Supplier::create($validated);
        return response()->json(['success' => true, 'data' => $supplier, 'message' => 'Fournisseur créé'], 201);
    }

    public function show($id): JsonResponse
    {
        return response()->json(['success' => true, 'data' => Supplier::findOrFail($id)]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $supplier = Supplier::findOrFail($id);
        $validated = $request->validate(Supplier::validationRulesUpdate());
        $supplier->update($validated);
        return response()->json(['success' => true, 'data' => $supplier->fresh(), 'message' => 'Fournisseur modifié']);
    }

    public function destroy($id): JsonResponse
    {
        Supplier::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Fournisseur supprimé']);
    }
}
