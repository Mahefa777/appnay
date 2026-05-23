<?php

namespace Database\Seeders;

use App\Models\Invoice;
use App\Models\Patient;
use Illuminate\Database\Seeder;

class InvoiceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all();

        if ($patients->isEmpty()) {
            $this->command->warn('No patients found. Please run PatientSeeder first.');
            return;
        }

        // Créer des factures de test
        $invoices = [
            [
                'invoice_number' => 'FAC-2024-0001',
                'patient_id' => $patients->first()->id,
                'invoice_date' => now()->format('Y-m-d'),
                'due_date' => now()->addDays(7)->format('Y-m-d'),
                'total_amount' => 25000,
                'paid_amount' => 0,
                'status' => 'draft',
                'items' => json_encode([
                    ['name' => 'Consultation générale', 'quantity' => 1, 'price' => 25000]
                ]),
                'notes' => 'Consultation générale'
            ],
            [
                'invoice_number' => 'FAC-2024-0002',
                'patient_id' => $patients->skip(1)->first()->id,
                'invoice_date' => now()->subDays(2)->format('Y-m-d'),
                'due_date' => now()->addDays(5)->format('Y-m-d'),
                'total_amount' => 45000,
                'paid_amount' => 45000,
                'status' => 'paid',
                'items' => json_encode([
                    ['name' => 'Consultation spécialisée', 'quantity' => 1, 'price' => 35000],
                    ['name' => 'Analyse sanguine', 'quantity' => 1, 'price' => 10000]
                ]),
                'notes' => 'Consultation cardiologique + analyse'
            ],
            [
                'invoice_number' => 'FAC-2024-0003',
                'patient_id' => $patients->skip(2)->first()->id,
                'invoice_date' => now()->subDays(1)->format('Y-m-d'),
                'due_date' => now()->addDays(6)->format('Y-m-d'),
                'total_amount' => 75000,
                'paid_amount' => 25000,
                'status' => 'sent',
                'items' => json_encode([
                    ['name' => 'Consultation urgente', 'quantity' => 1, 'price' => 50000],
                    ['name' => 'Médicaments', 'quantity' => 3, 'price' => 25000]
                ]),
                'notes' => 'Consultation urgente + prescription'
            ]
        ];

        foreach ($invoices as $invoice) {
            Invoice::create($invoice);
        }

        $this->command->info('Invoices seeded successfully!');
    }
}
