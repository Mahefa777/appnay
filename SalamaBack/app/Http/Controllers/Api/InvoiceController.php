<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\CareSession;
use App\Services\InvoiceService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Exception;

class InvoiceController extends Controller
{
    public function __construct(
        protected InvoiceService $invoiceService
    ) {}

    /**
     * Liste des factures avec pagination et filtres.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Invoice::with(['patient', 'careSession', 'payments']);

        if ($request->filled('patient_id')) {
            $query->where('patient_id', $request->get('patient_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->get('status'));
        }

        if ($request->filled('date')) {
            $query->whereDate('invoice_date', $request->get('date'));
        }

        $invoices = $query->orderBy('invoice_date', 'desc')->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $invoices,
        ]);
    }

    /**
     * Génération d'une facture depuis une session de soins.
     */
    public function generateFromSession(Request $request, $sessionId): JsonResponse
    {
        $session = CareSession::findOrFail($sessionId);

        $validated = $request->validate([
            'billing_item_ids' => 'nullable|array',
            'billing_item_ids.*' => 'integer|exists:billing_items,id',
            'discount_amount' => 'nullable|numeric|min:0',
        ]);

        try {
            $invoice = $this->invoiceService->generateFromSession(
                $session,
                $validated['billing_item_ids'] ?? null,
                $validated['discount_amount'] ?? 0.0
            );

            // La facture vient d'absorber des montants automatiques : les écrans
            // financiers doivent le refléter sans attendre le renouvellement du cache.
            DashboardController::purgerCache($invoice->etablissement_id ?? $session->etablissement_id);

            return response()->json([
                'success' => true,
                'data' => $invoice,
                'message' => 'Facture générée avec succès',
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Détails d'une facture.
     */
    public function show($id): JsonResponse
    {
        $invoice = Invoice::with(['patient', 'careSession', 'invoiceItems', 'payments'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $invoice,
        ]);
    }

    /**
     * Émettre officiellement une facture.
     */
    public function issue($id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);

        try {
            $issued = $this->invoiceService->issue($invoice);

            // L'émission fait sortir la facture du brouillon : le montant
            // « facturé » du tableau de bord doit être recalculé immédiatement.
            DashboardController::purgerCache($issued->etablissement_id);

            return response()->json([
                'success' => true,
                'data' => $issued,
                'message' => 'Facture émise avec succès',
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Annuler une facture.
     */
    public function cancel(Request $request, $id): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $invoice = Invoice::findOrFail($id);

        try {
            $cancelled = $this->invoiceService->cancel($invoice, $request->get('reason'));
            DashboardController::purgerCache($cancelled->etablissement_id);

            return response()->json([
                'success' => true,
                'data' => $cancelled,
                'message' => 'Facture annulée avec succès',
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Factures d'un patient.
     */
    public function getByPatient($patientId): JsonResponse
    {
        $invoices = Invoice::with(['payments', 'invoiceItems'])
            ->where('patient_id', $patientId)
            ->orderBy('invoice_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $invoices,
        ]);
    }
}
