<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Invoice;
use App\Services\PaymentService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Exception;

class PaymentController extends Controller
{
    public function __construct(
        protected PaymentService $paymentService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Payment::with(['invoice', 'invoice.patient', 'patient', 'createdByPersonnel']);
        
        if ($request->filled('patient_id')) {
            $query->where('patient_id', $request->patient_id);
        }
        if ($request->filled('invoice_id')) {
            $query->where('invoice_id', $request->invoice_id);
        }
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->whereHas('patient', fn($pq) => $pq->where('nom_complet', 'LIKE', "%{$search}%")
                    ->orWhere('phone', 'LIKE', "%{$search}%"))
                  ->orWhere('transaction_reference', 'LIKE', "%{$search}%")
                  ->orWhere('notes', 'LIKE', "%{$search}%");
            });
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('payment_method')) {
            $query->where('payment_method', $request->payment_method);
        }
        if ($request->filled('date_from')) {
            $query->whereDate('payment_date', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('payment_date', '<=', $request->date_to);
        }
        
        $query->orderBy('created_at', 'desc');
        
        $perPage = $request->get('per_page', 20);
        $payments = $query->paginate($perPage);
        
        return response()->json([
            'success' => true,
            'data' => $payments,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'invoice_id' => 'required|exists:invoices,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_date' => 'nullable|date',
            'payment_method' => 'required|in:cash,credit_card,bank_transfer,insurance,mobile_money',
            'transaction_reference' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $invoice = Invoice::findOrFail($validated['invoice_id']);

        try {
            $payment = $this->paymentService->recordPayment($invoice, $validated);

            // L'encaissement change facturé / encaissé / revenus : purger sinon
            // le tableau de bord affiche l'ancien montant jusqu'à expiration.
            \App\Http\Controllers\Api\DashboardController::purgerCache($invoice->etablissement_id);

            return response()->json([
                'success' => true,
                'data' => $payment->load(['invoice', 'patient']),
                'message' => 'Règlement enregistré avec succès',
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    public function show(Payment $payment): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $payment->load('invoice', 'patient'),
        ]);
    }

    /**
     * Annuler (void) un paiement.
     */
    public function void(Request $request, $id): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $payment = Payment::findOrFail($id);

        try {
            $voided = $this->paymentService->voidPayment($payment, $request->get('reason'));

            \App\Http\Controllers\Api\DashboardController::purgerCache($payment->etablissement_id);

            return response()->json([
                'success' => true,
                'data' => $voided,
                'message' => 'Paiement annulé avec succès',
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    public function destroy(Payment $payment): JsonResponse
    {
        return $this->void(request(), $payment->id);
    }
}