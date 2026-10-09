<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Etablissement;
use App\Models\Patient;
use App\Models\Invoice;
use App\Services\CareSessionService;
use App\Services\BillableItemService;
use App\Services\InvoiceService;
use Illuminate\Foundation\Testing\DatabaseMigrations;

class InvoiceNumberingTest extends TestCase
{
    use DatabaseMigrations;

    /**
     * L'index unique `invoices_invoice_number_unique` est mondial, alors que le modèle
     * Invoice porte un global scope `etablissement`. Deux établissements facturant le
     * même jour doivent donc obtenir deux numéros différents : sinon le second reçoit
     * une erreur 1062 (Duplicate entry) et la facturation est bloquée.
     */
    public function test_invoice_numbers_are_unique_across_etablissements()
    {
        $sessionService = app(CareSessionService::class);
        $billableService = app(BillableItemService::class);
        $invoiceService = app(InvoiceService::class);

        // 0. Créer les établissements de référence
        $etablissement1 = Etablissement::create([
            'nom' => 'Centre A',
            'email' => 'centre_a@example.com',
            'password' => bcrypt('password'),
            'telephone' => '0330000001',
            'ville' => 'Antananarivo',
            'is_active' => true,
        ]);
        $etablissement2 = Etablissement::create([
            'nom' => 'Centre B',
            'email' => 'centre_b@example.com',
            'password' => bcrypt('password'),
            'telephone' => '0330000002',
            'ville' => 'Toamasina',
            'is_active' => true,
        ]);

        $numbers = [];

        foreach ([1, 2] as $etabId) {
            $patient = Patient::create([
                'nom' => 'Rakoto',
                'prenom' => 'Jean',
                'sexe' => 'M',
                'age' => 30,
                'phone' => '03400000' . $etabId,
                'etablissement_id' => $etabId,
            ]);

            $session = $sessionService->getOrCreateActiveSession($patient->id, null, $etabId);

            $billableService->registerAct(
                $session,
                $patient,
                'Consultation générale',
                'CONS-GEN',
                1
            );

            $invoice = $invoiceService->generateFromSession($session);

            $this->assertStringStartsWith('FAC-' . date('Ymd') . '-', $invoice->invoice_number);
            $this->assertEquals($etabId, (int) $invoice->etablissement_id);

            $numbers[] = $invoice->invoice_number;
        }

        // Aucune collision entre les deux établissements
        $this->assertCount(2, array_unique($numbers));
    }

    /**
     * Un numéro déjà utilisé (y compris par un autre établissement) doit être
     * sauté par la génération, sans remonter d'erreur 1062.
     */
    public function test_existing_invoice_number_is_skipped()
    {
        $sessionService = app(CareSessionService::class);
        $billableService = app(BillableItemService::class);
        $invoiceService = app(InvoiceService::class);

        // 0. Créer les établissements de référence
        Etablissement::create([
            'nom' => 'Centre A',
            'email' => 'centre_a@example.com',
            'password' => bcrypt('password'),
            'telephone' => '0330000001',
            'ville' => 'Antananarivo',
            'is_active' => true,
        ]);
        Etablissement::create([
            'nom' => 'Centre B',
            'email' => 'centre_b@example.com',
            'password' => bcrypt('password'),
            'telephone' => '0330000002',
            'ville' => 'Toamasina',
            'is_active' => true,
        ]);

        // Facture préexistante de l'établissement 1 occupant le premier numéro du jour
        $invoiceService = app(InvoiceService::class);

        // L'établissement 2 crée ensuite sa facture
        $patient1 = Patient::create([
            'nom' => 'Randria',
            'prenom' => 'Paul',
            'sexe' => 'M',
            'age' => 40,
            'phone' => '0340000010',
            'etablissement_id' => 1,
        ]);
        $session1 = $sessionService->getOrCreateActiveSession($patient1->id, null, 1);
        $billableService->registerAct($session1, $patient1, 'Consultation générale', 'CONS-GEN', 1);
        $existing = $invoiceService->generateFromSession($session1);

        // L'établissement 2 crée ensuite sa facture
        $patient2 = Patient::create([
            'nom' => 'Rasoanaivo',
            'prenom' => 'Marie',
            'sexe' => 'F',
            'age' => 35,
            'phone' => '0340000020',
            'etablissement_id' => 2,
        ]);
        $session2 = $sessionService->getOrCreateActiveSession($patient2->id, null, 2);
        $billableService->registerAct($session2, $patient2, 'Consultation générale', 'CONS-GEN', 1);
        $new = $invoiceService->generateFromSession($session2);

        $this->assertNotEquals($existing->invoice_number, $new->invoice_number);
        $this->assertEquals(1, Invoice::withoutGlobalScopes()
            ->where('invoice_number', $existing->invoice_number)
            ->count());
    }
}
