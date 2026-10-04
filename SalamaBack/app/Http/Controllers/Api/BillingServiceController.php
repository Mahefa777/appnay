<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Services\BillingCatalogService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Http\JsonResponse;

class BillingServiceController extends Controller
{
    public function __construct(
        protected BillingCatalogService $catalogService
    ) {}

    protected function resolveEtablissementId(Request $request): int
    {
        $user = $request->user() ?? auth()->user();
        if ($user && !empty($user->etablissement_id)) {
            return (int) $user->etablissement_id;
        }

        $headerId = $request->header('X-Etablissement-Id');
        if (!empty($headerId)) {
            return (int) $headerId;
        }

        return 1;
    }

    /**
     * Liste complÃƒÂ¨te des services et tarifs pour administration.
     */
    public function index(Request $request): JsonResponse
    {
        $etabId = $this->resolveEtablissementId($request);
        $services = $this->catalogService->listCatalog($etabId);

        return response()->json([
            'success' => true,
            'data' => $services,
        ]);
    }

    /**
     * CrÃƒÂ©ation d'un nouveau tarif/service au catalogue.
     */
    public function store(Request $request): JsonResponse
    {
        $etabId = $this->resolveEtablissementId($request);

        $validated = $request->validate([
            // Un code de service en double fausserait la facturation : deux
            // prestations distinctes avec le meme code seraient indiscernables
            // dans les factures. On le refuse donc explicitement.
            'code' => [
                'required', 'string', 'max:50',
                Rule::unique('services', 'code')
                    ->where(fn ($q) => $q->where('etablissement_id', $etabId)),
            ],
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0|max:999999999',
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
            'message' => 'Service ajoutÃƒÂ© au catalogue avec succÃƒÂ¨s',
        ], 201);
    }

    /**
     * Mise ÃƒÂ  jour du tarif d'un service.
     */
    public function updatePrice(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'price' => 'required|numeric|min:0|max:999999999',
            'reason' => 'nullable|string|max:255',
        ]);

        $service = Service::findOrFail($id);
        $updated = $this->catalogService->updatePrice($service, (float) $validated['price'], $validated['reason'] ?? null);

        return response()->json([
            'success' => true,
            'data' => $updated,
            'message' => 'Tarif mis ÃƒÂ  jour avec succÃƒÂ¨s',
        ]);
    }

    /**
     * Mise ÃƒÂ  jour des informations d'un service.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $service = Service::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'code' => 'sometimes|required|string|max:50',
            'price' => 'sometimes|required|numeric|min:0|max:999999999',
            'category' => 'nullable|string|max:100',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $service->update($validated);

        return response()->json([
            'success' => true,
            'data' => $service,
            'message' => 'Service modifiÃƒÂ© avec succÃƒÂ¨s',
        ]);
    }

    /**
     * Supprimer une prestation du catalogue tarifaire.
     * Soft delete : l'historique de facturation existant reste intact.
     */
    public function destroy($id): JsonResponse
    {
        $service = Service::findOrFail($id);
        $linkedBills = $service->billingItems()->count();

        $this->catalogService->deleteService($service);

        return response()->json([
            'success' => true,
            'data' => ['id' => (int) $id, 'linked_billing_items' => $linkedBills],
            'message' => $linkedBills > 0
                ? 'Prestation supprimÃƒÂ©e du catalogue (les factures dÃƒÂ©jÃƒÂ  ÃƒÂ©mises conservent son libellÃƒÂ©)'
                : 'Prestation supprimÃƒÂ©e du catalogue',
        ]);
    }

    /**
     * Activer / dÃƒÂ©sactiver un service.
     */
    public function toggleStatus($id): JsonResponse
    {
        $service = Service::findOrFail($id);
        $service->is_active = !$service->is_active;
        $service->save();

        return response()->json([
            'success' => true,
            'data' => $service,
            'message' => 'Statut du service modifiÃƒÂ©',
        ]);
    }
}

