<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class InvoiceController extends Controller
{
    public function index(): JsonResponse
    {
        $invoices = Invoice::with(['patient', 'consultation'])->get();

        return response()->json([
            'success' => true,
            'data' => $invoices
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'consultation_id' => 'nullable|exists:consultations,id',
            'invoice_date' => 'required|date',
            'due_date' => 'required|date|after_or_equal:invoice_date',
            'total_amount' => 'required|numeric|min:0',
            'paid_amount' => 'nullable|numeric|min:0',
            'status' => 'sometimes|in:draft,sent,paid,overdue,cancelled',
            'items' => 'nullable|array',
            'notes' => 'nullable|string'
        ]);

        // Generate invoice number
        $invoiceNumber = 'FAC-' . date('Y') . '-' . str_pad(Invoice::count() + 1, 4, '0', STR_PAD_LEFT);
        
        $invoice = Invoice::create(array_merge(['invoice_number' => $invoiceNumber], $validated));
        $invoice->load(['patient', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $invoice,
            'message' => 'Facture créée avec succès'
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $invoice = Invoice::with(['patient', 'consultation'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $invoice
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);

        $validated = $request->validate([
            'invoice_date' => 'sometimes|date',
            'due_date' => 'sometimes|date|after_or_equal:invoice_date',
            'total_amount' => 'sometimes|numeric|min:0',
            'paid_amount' => 'sometimes|numeric|min:0',
            'status' => 'sometimes|in:draft,sent,paid,overdue,cancelled',
            'items' => 'nullable|array',
            'notes' => 'nullable|string'
        ]);

        $invoice->update($validated);
        $invoice->load(['patient', 'consultation']);

        return response()->json([
            'success' => true,
            'data' => $invoice,
            'message' => 'Facture mise à jour avec succès'
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);
        $invoice->delete();

        return response()->json([
            'success' => true,
            'message' => 'Facture supprimée avec succès'
        ]);
    }

    public function getByPatient($patientId): JsonResponse
    {
        $invoices = Invoice::with(['consultation'])
            ->where('patient_id', $patientId)
            ->orderBy('invoice_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $invoices
        ]);
    }
}
