<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Etablissement;
use App\Models\Patient;
use App\Models\Personnel;
use App\Models\CareSession;
use App\Models\BillingItem;
use App\Models\Invoice;
use App\Models\Service;
use App\Services\CareSessionService;
use App\Services\BillableItemService;
use App\Services\InvoiceService;
use App\Services\PaymentService;
use App\Services\FinancialAuditService;
use Illuminate\Foundation\Testing\DatabaseMigrations;

class BillingCentralizedTest extends TestCase
{
    use DatabaseMigrations;

    public function test_care_session_and_billing_item_auto_creation_and_payment_flow()
    {
        $auditService = app(FinancialAuditService::class);
        $catalogService = app(\App\Services\BillingCatalogService::class);
        $sessionService = app(CareSessionService::class);
        $billableService = app(BillableItemService::class);
        $invoiceService = app(InvoiceService::class);
        $paymentService = app(PaymentService::class);

        // 0. Créer un établissement de référence
        $etablissement = Etablissement::create([
            'nom' => 'Centre de Soins de Test',
            'email' => 'test@example.com',
            'password' => bcrypt('password'),
            'telephone' => '0330000001',
            'ville' => 'Antananarivo',
            'is_active' => true,
        ]);

        // 1. Créer un patient
        $patient = Patient::create([
            'nom' => 'Rakoto',
            'prenom' => 'Jean',
            'sexe' => 'M',
            'age' => 30,
            'phone' => '0340000001',
            'etablissement_id' => 1,
        ]);

        // 2. Créer un tarif au catalogue
        $service = Service::create([
            'etablissement_id' => 1,
            'code' => 'CONS-GEN',
            'name' => 'Consultation Générale',
            'price' => 20000.00,
            'category' => 'Consultation',
            'is_active' => true,
        ]);

        // 3. Auto-création de la session au premier acte
        $session = $sessionService->getOrCreateActiveSession($patient->id, null, 1);
        $this->assertNotNull($session);
        $this->assertEquals('open', $session->status);
        $this->assertStringStartsWith('SES-', $session->session_number);

        // 4. Enregistrement de l'acte médical
        $billingItem = $billableService->registerAct(
            $session,
            $patient, // Simuler une source
            'Consultation générale',
            'CONS-GEN',
            1
        );

        $this->assertEquals(20000.00, (float) $billingItem->total_amount);
        $this->assertEquals('pending', $billingItem->status);

        // 5. Génération de facture depuis la session
        $invoice = $invoiceService->generateFromSession($session);
        $this->assertEquals(20000.00, (float) $invoice->total_amount);
        $this->assertEquals('draft', $invoice->status);
        $this->assertCount(1, $invoice->invoiceItems);

        // 6. Émission de la facture
        $issuedInvoice = $invoiceService->issue($invoice);
        $this->assertEquals('issued', $issuedInvoice->status);

        // 7. Enregistrement d'un paiement partiel
        $payment = $paymentService->recordPayment($issuedInvoice, [
            'amount' => 10000.00,
            'payment_method' => 'cash',
        ]);

        $issuedInvoice->refresh();
        $this->assertEquals(10000.00, (float) $issuedInvoice->paid_amount);
        $this->assertEquals('partially_paid', $issuedInvoice->status);

        // 8. Solde du paiement
        $payment2 = $paymentService->recordPayment($issuedInvoice, [
            'amount' => 10000.00,
            'payment_method' => 'mobile_money',
        ]);

        $issuedInvoice->refresh();
        $this->assertEquals(20000.00, (float) $issuedInvoice->paid_amount);
        $this->assertEquals('paid', $issuedInvoice->status);

        // Vérifier que le billingItem est passé à 'paid'
        $billingItem->refresh();
        $this->assertEquals('paid', $billingItem->status);
    }
}
