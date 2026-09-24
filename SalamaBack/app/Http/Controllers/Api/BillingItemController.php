<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BillingItem;
use App\Services\BillableItemService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Exception;

class BillingItemController extends Controller
{
    public function __construct(
        protected BillableItemService $billingItemService
    ) {}

    /**
     * Liste des éléments facturables (filtres possibles par session, statut, patient).
     */
    public function index(Request $request): JsonResponse
    {
        $query = BillingItem::with(['careSession', 'patient', 'service']);

        if ($request->filled('session_id')) {
            $query->where('session_id', $request->get('session_id'));
        }

        if ($request->filled('patient_id')) {
            $query->where('patient_id', $request->get('patient_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->get('status'));
        }

        $items = $query->orderBy('created_at', 'desc')->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $items,
        ]);
    }

    /**
     * Annuler un élément facturable.
     */
    public function cancel(Request $request, $id): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $item = BillingItem::findOrFail($id);

        try {
            $cancelled = $this->billingItemService->cancel($item, $request->get('reason'));

            return response()->json([
                'success' => true,
                'data' => $cancelled,
                'message' => 'Élément facturable annulé',
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Autoriser la gratuité d'un acte.
     */
    public function markFree(Request $request, $id): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $item = BillingItem::findOrFail($id);
        $user = auth()->user();

        $freeItem = $this->billingItemService->grantFree($item, $request->get('reason'), $user->id);

        return response()->json([
            'success' => true,
            'data' => $freeItem,
            'message' => 'Acte marqué comme gratuit',
        ]);
    }
}
