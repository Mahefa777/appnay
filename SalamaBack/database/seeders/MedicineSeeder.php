<?php

namespace Database\Seeders;

use App\Models\Medicine;
use Illuminate\Database\Seeder;

class MedicineSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $medicines = [
            [
                'name' => 'Paracétamol 500mg',
                'generic_name' => 'Paracétamol',
                'category' => 'Antalgique',
                'description' => 'Comprimé de paracétamol 500mg pour le traitement de la douleur et de la fièvre',
                'dosage_form' => 'Comprimé',
                'strength' => '500mg',
                'price' => 500,
                'stock_quantity' => 1000,
                'min_stock_level' => 100,
                'manufacturer' => 'PharmaMad',
                'batch_number' => 'BCH2024001',
                'expiry_date' => now()->addYears(2)->format('Y-m-d'),
                'requires_prescription' => false,
                'is_active' => true
            ],
            [
                'name' => 'Amoxicilline 1g',
                'generic_name' => 'Amoxicilline',
                'category' => 'Antibiotique',
                'description' => 'Antibiotique à large spectre pour le traitement des infections bactériennes',
                'dosage_form' => 'Gélule',
                'strength' => '1g',
                'price' => 1500,
                'stock_quantity' => 500,
                'min_stock_level' => 50,
                'manufacturer' => 'BioLab',
                'batch_number' => 'BCH2024002',
                'expiry_date' => now()->addYears(3)->format('Y-m-d'),
                'requires_prescription' => true,
                'is_active' => true
            ],
            [
                'name' => 'Ibuprofène 400mg',
                'generic_name' => 'Ibuprofène',
                'category' => 'Anti-inflammatoire',
                'description' => 'Anti-inflammatoire non stéroïdien pour le traitement de la douleur et de l\'inflammation',
                'dosage_form' => 'Comprimé',
                'strength' => '400mg',
                'price' => 800,
                'stock_quantity' => 750,
                'min_stock_level' => 75,
                'manufacturer' => 'MediPlus',
                'batch_number' => 'BCH2024003',
                'expiry_date' => now()->addYears(2)->format('Y-m-d'),
                'requires_prescription' => false,
                'is_active' => true
            ],
            [
                'name' => 'Vitamine C 500mg',
                'generic_name' => 'Acide ascorbique',
                'category' => 'Vitamine',
                'description' => 'Supplément vitaminique pour renforcer le système immunitaire',
                'dosage_form' => 'Comprimé effervescent',
                'strength' => '500mg',
                'price' => 300,
                'stock_quantity' => 2000,
                'min_stock_level' => 200,
                'manufacturer' => 'HealthVit',
                'batch_number' => 'BCH2024004',
                'expiry_date' => now()->addYears(4)->format('Y-m-d'),
                'requires_prescription' => false,
                'is_active' => true
            ],
            [
                'name' => 'Salbutamol 100µg',
                'generic_name' => 'Salbutamol',
                'category' => 'Bronchodilatateur',
                'description' => 'Bronchodilatateur pour le traitement de l\'asthme et des maladies respiratoires',
                'dosage_form' => 'Aérosol',
                'strength' => '100µg/dose',
                'price' => 5000,
                'stock_quantity' => 200,
                'min_stock_level' => 20,
                'manufacturer' => 'RespCare',
                'batch_number' => 'BCH2024005',
                'expiry_date' => now()->addYears(2)->format('Y-m-d'),
                'requires_prescription' => true,
                'is_active' => true
            ]
        ];

        foreach ($medicines as $medicine) {
            Medicine::create($medicine);
        }

        $this->command->info('Medicines seeded successfully!');
    }
}
