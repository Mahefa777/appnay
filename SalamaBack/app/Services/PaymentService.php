<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Exception;

class PaymentService
{
    public function __construct(
        protected FinancialAuditService $auditService
    ) {}

    /**
     * Enregistrer un paiement (total ou partiel) sur une facture avec protection anti-surpaiement.
     */
    public function recordPayment(Invoice $invoice, array $payload, ?int $personnelId = null): Payment
    {
        return DB::transaction(function () use ($invoice, $payload, $personnelId) {
            // Verrouiller la facture pour le calcul du solde
            $lockedInvoice = Invoice::where('id', $invoice->id)->lockForUpdate()->first();

            $amount = (float) ($payload['amount'] ?? 0);
            if ($amount <= 0) {
                throw new Exception('Le montant du paiement doit être supérieur à zéro.');
            }

            $currentPaid = (float) $lockedInvoice->paid_amount;
            $totalAmount = (float) $lockedInvoice->total_amount;
            $remaining = round($totalAmount - $currentPaid, 2);

            // Vérification anti-surpaiement
            if ($amount > $remaining) {
                throw new Exception(sprintf(
                    'Le montant proposé (%s) dépasse le reste dû (%s). Opération rejetée.',
                    number_format($amount, 2),
                    number_format($remaining, 2)
                ));
            }

            $userId = $personnelId ?? (auth()->user() ? auth()->user()->id : null);

            $payment = Payment::create([
                'etablissement_id' => $lockedInvoice->etablissement_id,
                'invoice_id' => $lockedInvoice->id,
                'patient_id' => $lockedInvoice->patient_id,
                'amount' => $amount,
                'payment_date' => $payload['payment_date'] ?? now(),
                'payment_method' => $payload['payment_method'] ?? 'cash',
                'transaction_reference' => $payload['transaction_reference'] ?? null,
                'status' => 'completed',
                'notes' => $payload['notes'] ?? null,
                'created_by' => $userId,
            ]);

            // Mettre à jour la facture
            $newPaid = round($currentPaid + $amount, 2);
            $newStatus = ($newPaid >= $totalAmount) ? 'paid' : 'partially_paid';

            $lockedInvoice->update([
                'paid_amount' => $newPaid,
                'status' => $newStatus,
            ]);

            // Si la facture est totalement payée, marquer les billing_items comme 'paid'
            if ($newStatus === 'paid') {
                $lockedInvoice->invoiceItems()->with('billingItem')->get()->each(function ($line) {
                    if ($line->billingItem) {
                        $line->billingItem->update(['status' => 'paid']);
                    }
                });
            }

            $this->auditService->log(
                'payment.recorded',
                $payment,
                null,
                [
                    'amount' => $amount,
                    'invoice_id' => $lockedInvoice->id,
                    'invoice_status' => $newStatus,
                    'invoice_paid_total' => $newPaid,
                ],
                'Enregistrement d\'un règlement'
            );

            return $payment;
        });
    }

    /**
     * Annuler (soft-delete / void) un paiement avec ajustement du solde de la facture.
     */
    public function voidPayment(Payment $payment, string $reason, ?int $personnelId = null): Payment
    {
        return DB::transaction(function () use ($payment, $reason, $personnelId) {
            $invoice = Invoice::where('id', $payment->invoice_id)->lockForUpdate()->first();
            $userId = $personnelId ?? (auth()->user() ? auth()->user()->id : null);

            $paymentAmount = (float) $payment->amount;
            $oldPaid = (float) $invoice->paid_amount;
            $newPaid = max(0, round($oldPaid - $paymentAmount, 2));

            $newStatus = ($newPaid <= 0) ? ($invoice->issued_at ? 'issued' : 'draft') : 'partially_paid';

            $payment->update([
                'status' => 'voided',
                'cancelled_by' => $userId,
                'cancelled_at' => now(),
                'cancellation_reason' => $reason,
            ]);
            $payment->delete(); // Soft delete

            $invoice->update([
                'paid_amount' => $newPaid,
                'status' => $newStatus,
            ]);

            // Si la facture n'est plus totalement payée, remettre les billing_items à 'invoiced'
            $invoice->invoiceItems()->with('billingItem')->get()->each(function ($line) {
                if ($line->billingItem) {
                    $line->billingItem->update(['status' => 'invoiced']);
                }
            });

            $this->auditService->log(
                'payment.voided',
                $payment,
                ['paid_amount' => $oldPaid, 'status' => 'completed'],
                ['paid_amount' => $newPaid, 'status' => 'voided', 'reason' => $reason],
                $reason
            );

            return $payment;
        });
    }
}
