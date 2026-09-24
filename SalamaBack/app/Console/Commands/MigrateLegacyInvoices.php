<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\CareSession;
use Illuminate\Support\Facades\DB;

class MigrateLegacyInvoices extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'billing:migrate-legacy {--execute : Appliquer réellement les modifications en base}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Migrer les anciennes factures JSON vers invoice_items et lier aux sessions';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $isExecute = $this->option('execute');
        $this->info($isExecute ? '🚀 Exécution de la migration legacy...' : '🔍 Mode simulation (Dry-Run)...');

        $invoices = Invoice::whereNull('session_id')
            ->orWhere('legacy', true)
            ->get();

        $this->info(sprintf('Trouvé %d factures à analyser.', $invoices->count()));

        $migratedCount = 0;

        foreach ($invoices as $invoice) {
            $this->line(sprintf('Traitement Facture #%s (ID: %d)', $invoice->invoice_number, $invoice->id));

            if ($isExecute) {
                DB::transaction(function () use ($invoice, &$migratedCount) {
                    // 1. Créer ou trouver une session rétroactive
                    $session = CareSession::firstOrCreate(
                        [
                            'etablissement_id' => $invoice->etablissement_id ?? 1,
                            'patient_id' => $invoice->patient_id,
                            'status' => 'closed',
                        ],
                        [
                            'session_number' => 'SES-LEGACY-' . str_pad($invoice->id, 5, '0', STR_PAD_LEFT),
                            'opened_at' => $invoice->invoice_date ?? $invoice->created_at,
                            'closed_at' => $invoice->created_at,
                            'notes' => 'Session créée rétroactivement lors de la migration legacy',
                        ]
                    );

                    $invoice->session_id = $session->id;
                    $invoice->legacy = true;
                    $invoice->subtotal = $invoice->total_amount;
                    $invoice->save();

                    // 2. Si items JSON présent et pas encore de invoice_items
                    if (!empty($invoice->items) && is_array($invoice->items) && $invoice->invoiceItems()->count() === 0) {
                        foreach ($invoice->items as $item) {
                            InvoiceItem::create([
                                'invoice_id' => $invoice->id,
                                'label' => $item['name'] ?? $item['description'] ?? 'Prestation médicale',
                                'quantity' => $item['quantity'] ?? 1,
                                'unit_price' => $item['price'] ?? $item['unit_price'] ?? 0,
                                'total_amount' => $item['total'] ?? $item['total_amount'] ?? (($item['quantity'] ?? 1) * ($item['price'] ?? 0)),
                            ]);
                        }
                    }

                    $migratedCount++;
                });
            } else {
                $migratedCount++;
            }
        }

        $this->info(sprintf('✅ Terminé : %d factures traitées.', $migratedCount));
        if (!$isExecute) {
            $this->warn('Rappel : Exécutez avec --execute pour appliquer les changements.');
        }

        return Command::SUCCESS;
    }
}
