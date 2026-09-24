<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Services\BillingCatalogService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class BillingServiceController extends Controller
{
    public function __construct(
        protected BillingCatalogService $catalogService
    ) {}

    /**
     * Liste complète des services et tarifs pour administration.
     */
    public function index(): JsonResponse
    {
        $etabId = auth()->user()->etablissement_id ?? 1;
        $services = $this->catalogService->listCatalog($etabId);

        return response()->json([
            'success' => true,
            'data' => $services,
        ]);
    }

    /**
     * Création d'un nouveau tarif/service au catalogue.
     */
    public function store(Request $request): JsonResponse
    {
        $etabId = auth()->user()->etablissement_id ?? 1;

        $validated = $request->validate([
            'code' => 'required|string|max:50',
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'category' => 'nullable|string|max:100',
            'description' => 'nullable|string',
            'duration_minutes' => 'nullable|integer',
            'is_active' => 'sometimes|boolean',
        ]);

        $validated['etablissement_id'] = $etabId;

        $service = $this->catalogService->createService($validated);

        return response()->json([
            'success' => true,
            'data' => $service,
            'message' => 'Service ajouté au catalogue avec succès',
        ], 201);
    }

    /**
     * Mise à jour du tarif d'un service.
     */
    public function updatePrice(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'price' => 'required|numeric|min:0',
            'reason' => 'nullable|string|max:255',
        ]);

        $service = Service::findOrFail($id);
        $updated = $this->catalogService->updatePrice($service, (float) $validated['price'], $validated['reason'] ?? null);

        return response()->json([
            'success' => true,
            'data' => $updated,
            'message' => 'Tarif mis à jour avec succès',
        ]);
    }

    /**
     * Mise à jour des informations d'un service.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $service = Service::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'code' => 'sometimes|required|string|max:50',
            'price' => 'sometimes|required|numeric|min:0',
            'category' => 'nullable|string|max:100',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $service->update($validated);

        return response()->json([
            'success' => true,
            'data' => $service,
            'message' => 'Service modifié avec succès',
        ]);
    }

    /**
     * Activer / désactiver un service.
     */
    public function toggleStatus($id): JsonResponse
    {
        $service = Service::findOrFail($id);
        $service->is_active = !$service->is_active;
        $service->save();

        return response()->json([
            'success' => true,
            'data' => $service,
            'message' => 'Statut du service modifié',
        ]);
    }
}
