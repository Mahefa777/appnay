<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with(['invoice', 'invoice.patient', 'patient']);
        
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

    public function store(Request $request)
    {
        $validated = $request->validate([
            'invoice_id' => 'required|exists:invoices,id',
            'patient_id' => 'required|exists:patients,id',
            'amount' => 'required|numeric|min:0.01',
            'payment_date' => 'required|date',
            'payment_method' => 'required|in:cash,credit_card,bank_transfer,insurance,mobile_money',
            'transaction_reference' => 'nullable|string|max:255',
            'status' => 'in:pending,completed,failed,refunded',
            'notes' => 'nullable|string',
        ]);

        DB::beginTransaction();
        try {
            $payment = Payment::create($validated);

            if ($payment->status === 'completed') {
                $invoice = Invoice::findOrFail($payment->invoice_id);
                $invoice->paid_amount += $payment->amount;
                
                // Mettre à jour le statut de la facture si le montant total est atteint
                if ($invoice->paid_amount >= $invoice->total_amount) {
                    $invoice->status = 'paid';
                } else {
                    $invoice->status = 'sent'; // Partiellement payée
                }
                $invoice->save();
            }

            DB::commit();
            return response()->json($payment->load('invoice'), 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Erreur lors du paiement: ' . $e->getMessage()], 500);
        }
    }

    public function show(Payment $payment)
    {
        return response()->json($payment->load('invoice', 'patient'));
    }

    public function destroy(Payment $payment)
    {
        DB::beginTransaction();
        try {
            if ($payment->status === 'completed') {
                $invoice = Invoice::findOrFail($payment->invoice_id);
                $invoice->paid_amount -= $payment->amount;
                
                if ($invoice->paid_amount <= 0) {
                    $invoice->status = 'sent';
                } elseif ($invoice->paid_amount < $invoice->total_amount) {
                    $invoice->status = 'sent';
                }
                $invoice->save();
            }
            $payment->delete();
            
            DB::commit();
            return response()->json(null, 204);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Erreur lors de la suppression du paiement.'], 500);
        }
    }
}