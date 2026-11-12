<?php

namespace App\Services;

use App\Models\CareSession;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\BillingItem;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Exception;

class InvoiceService
{
    public function __construct(
        protected FinancialAuditService $auditService
    ) {}

    /**
     * Générer une facture à partir des billing_items 'pending' d'une session de soins.
     */
    public function generateFromSession(CareSession $session, ?array $selectedBillingItemIds = null, ?float $discountAmount = 0.0, ?int $personnelId = null): Invoice
    {
        return DB::transaction(function () use ($session, $selectedBillingItemIds, $discountAmount, $personnelId) {
            $query = BillingItem::where('session_id', $session->id)
                ->where('status', 'pending')
                ->lockForUpdate();

            if (!empty($selectedBillingItemIds)) {
                $query->whereIn('id', $selectedBillingItemIds);
            }

            $items = $query->get();

            if ($items->isEmpty()) {
                throw new Exception('Aucun élément facturable en attente pour cette session.');
            }

            $subtotal = $items->sum('total_amount');
            $discount = max(0, min($discountAmount ?? 0, $subtotal));
            $totalAmount = round($subtotal - $discount, 2);

            // Générer un numéro de facture unique (format: FAC-YYYYMMDD-XXXX).
            // L'index unique de `invoice_number` est mondial alors que le modèle porte
            // un global scope établissement : compter et tester WITHOUT Global Scopes,
            // sinon deux établissements créeraient le même FAC-YYYYMMDD-0001 et
            // l'insertion échouerait (erreur 1062) — ce qui bloquerait la facturation.
            $datePrefix = date('Ymd');

            $userId = $personnelId ?? (auth()->user() ? auth()->user()->id : null);

            $invoice = null;
            for ($attempt = 0; $attempt < 5 && !$invoice; $attempt++) {
                $countToday = Invoice::withoutGlobalScopes()
                    ->whereDate('created_at', today())
                    ->count() + 1 + $attempt;
                $invoiceNumber = sprintf('FAC-%s-%04d', $datePrefix, $countToday);

                // S'assurer de l'unicité, tous établissements confondus
                while (Invoice::withoutGlobalScopes()->where('invoice_number', $invoiceNumber)->exists()) {
                    $countToday++;
                    $invoiceNumber = sprintf('FAC-%s-%04d', $datePrefix, $countToday);
                }

                try {
                    $invoice = Invoice::create([
                        'invoice_number' => $invoiceNumber,
                        'etablissement_id' => $session->etablissement_id,
                        'patient_id' => $session->patient_id,
                        'session_id' => $session->id,
                        'invoice_date' => now()->toDateString(),
                        'due_date' => now()->addDays(7)->toDateString(),
                        'subtotal' => $subtotal,
                        'discount_amount' => $discount,
                        'total_amount' => $totalAmount,
                        'paid_amount' => 0.00,
                        'status' => 'draft',
                        'legacy' => false,
                    ]);
                } catch (QueryException $e) {
                    // Numéro pris entre-temps par une requête concurrente : on réessaie
                    if (! $e->errorInfo || ($e->errorInfo[1] ?? null) != 1062 || $attempt === 4) {
                        throw $e;
                    }
                }
            }

            if (! $invoice) {
                throw new Exception('Impossible de générer un numéro de facture unique. Réessayez.');
            }

            // Déterminer si les prestations rattachées à ces billing_items ont déjà été marquées comme payées
            $allPaidAmount = 0.0;
            foreach ($items as $item) {
                $isSourcePaid = false;
                if ($item->source_type && $item->source_id) {
                    try {
                        $source = $item->source_type::find($item->source_id);
                        if ($source) {
                            $statut = $source->statut_paiement ?? $source->payment_status ?? null;
                            if (in_array($statut, ['paye', 'paid', 'payee'])) {
                                $isSourcePaid = true;
                            }
                        }
                    } catch (\Throwable $e) {
                        // ignore
                    }
                }

                if ($isSourcePaid) {
                    $allPaidAmount += (float) $item->total_amount;
                }
            }

            // Créer les InvoiceItem
            foreach ($items as $item) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'billing_item_id' => $item->id,
                    'service_id' => $item->service_id,
                    'label' => $item->label,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'total_amount' => $item->total_amount,
                ]);
            }

            // Si les prestations sources étaient déjà réglées / payées
            if ($allPaidAmount > 0) {
                $actualPaid = min($totalAmount, $allPaidAmount);
                $isFullPaid = ($actualPaid >= $totalAmount);

                $invoice->update([
                    'paid_amount' => $actualPaid,
                    'status'      => $isFullPaid ? 'paid' : 'partially_paid',
                ]);

                // Créer le règlement correspondant dans la table des paiements (Mouvements & Caisse)
                \App\Models\Payment::create([
                    'etablissement_id'      => $session->etablissement_id,
                    'invoice_id'            => $invoice->id,
                    'patient_id'            => $session->patient_id,
                    'amount'                => $actualPaid,
                    'payment_date'          => now(),
                    'payment_method'        => 'cash',
                    'transaction_reference' => 'PAY-' . date('Ymd') . '-' . str_pad($invoice->id, 5, '0', STR_PAD_LEFT),
                    'status'                => 'completed',
                    'notes'                 => 'Règlement enregistré lors de la session de soins (prestation déjà marquée payée)',
                    'created_by'            => $userId,
                ]);

                // Mettre à jour le statut des billing items
                foreach ($items as $item) {
                    $item->update(['status' => $isFullPaid ? 'paid' : 'invoiced']);
                }
            } else {
                foreach ($items as $item) {
                    $item->update(['status' => 'invoiced']);
                }
            }

            $this->auditService->log(
                'invoice.created',
                $invoice,
                null,
                [
                    'invoice_number' => $invoiceNumber,
                    'subtotal' => $subtotal,
                    'total_amount' => $totalAmount,
                    'items_count' => $items->count(),
                ],
                'Génération de facture depuis session de soins'
            );

            return $invoice->load(['invoiceItems', 'patient', 'careSession']);
        });
    }

    /**
     * Émettre officiellement une facture (passe à 'issued' / verrouillée).
     */
    public function issue(Invoice $invoice, ?int $personnelId = null): Invoice
    {
        if ($invoice->status !== 'draft') {
            throw new Exception('Seule une facture en brouillon peut être émise.');
        }

        $userId = $personnelId ?? (auth()->user() ? auth()->user()->id : null);

        $invoice->update([
            'status' => 'issued',
            'issued_at' => now(),
            'issued_by' => $userId,
        ]);

        $this->auditService->log(
            'invoice.issued',
            $invoice,
            ['status' => 'draft'],
            ['status' => 'issued', 'issued_at' => now()->toDateTimeString()],
            'Émission officielle de facture'
        );

        return $invoice;
    }

    /**
     * Annuler une facture (revert les items en 'pending').
     */
    public function cancel(Invoice $invoice, string $reason, ?int $personnelId = null): Invoice
    {
        if ($invoice->status === 'paid' || $invoice->paid_amount > 0) {
            throw new Exception('Impossible d\'annuler une facture contenant des paiements enregistrés. Veuillez annuler les paiements d\'abord.');
        }

        return DB::transaction(function () use ($invoice, $reason) {
            $oldStatus = $invoice->status;

            // Revert les billing items associés à 'pending'
            $invoice->invoiceItems()->with('billingItem')->get()->each(function ($line) {
                if ($line->billingItem) {
                    $line->billingItem->update(['status' => 'pending']);
                }
            });

            $invoice->update([
                'status' => 'cancelled',
                'notes' => trim($invoice->notes . "\nAnnulation: " . $reason),
            ]);

            $this->auditService->log(
                'invoice.cancelled',
                $invoice,
                ['status' => $oldStatus],
                ['status' => 'cancelled', 'reason' => $reason],
                $reason
            );

            return $invoice;
        });
    }
}
