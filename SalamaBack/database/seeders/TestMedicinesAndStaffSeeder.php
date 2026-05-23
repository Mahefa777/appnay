<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Medicine;
use App\Models\Staff;

class TestMedicinesAndStaffSeeder extends Seeder
{
    public function run(): void
    {
        // Create test medicines
        $medicines = [
            [
                'name' => 'Paracétamol',
                'generic_name' => 'Acetaminophen',
                'category' => 'Antalgique',
                'description' => 'Antalgique et antipyrétique',
                'dosage_form' => 'comprimé',
                'strength' => '500mg',
                'price' => 1500.00,
                'stock_quantity' => 100,
                'min_stock_level' => 10,
                'manufacturer' => 'PharmaLab',
                'requires_prescription' => false,
                'is_active' => true
            ],
            [
                'name' => 'Amoxicilline',
                'generic_name' => 'Amoxicillin',
                'category' => 'Antibiotique',
                'description' => 'Antibiotique à large spectre',
                'dosage_form' => 'gélule',
                'strength' => '500mg',
                'price' => 2500.00,
                'stock_quantity' => 50,
                'min_stock_level' => 5,
                'manufacturer' => 'BioMed',
                'requires_prescription' => true,
                'is_active' => true
            ],
            [
                'name' => 'Ibuprofène',
                'generic_name' => 'Ibuprofen',
                'category' => 'Anti-inflammatoire',
                'description' => 'Anti-inflammatoire non stéroïdien',
                'dosage_form' => 'comprimé',
                'strength' => '400mg',
                'price' => 1800.00,
                'stock_quantity' => 75,
                'min_stock_level' => 8,
                'manufacturer' => 'MediCorp',
                'requires_prescription' => false,
                'is_active' => true
            ],
            [
                'name' => 'Aspirine',
                'generic_name' => 'Acetylsalicylic acid',
                'category' => 'Antalgique',
                'description' => 'Antalgique et anti-inflammatoire',
                'dosage_form' => 'comprimé',
                'strength' => '100mg',
                'price' => 1200.00,
                'stock_quantity' => 80,
                'min_stock_level' => 10,
                'manufacturer' => 'PharmaPlus',
                'requires_prescription' => false,
                'is_active' => true
            ]
        ];

        foreach ($medicines as $medicine) {
            Medicine::create($medicine);
        }

        // Create test staff
        $staff = [
            [
                'first_name' => 'Jean',
                'last_name' => 'Dupont',
                'email' => 'jean.dupont@salama.mg',
                'phone' => '034 12 345 67',
                'role' => 'doctor',
                'specialization' => 'Médecine générale',
                'license_number' => 'MED001',
                'hire_date' => '2023-01-15',
                'salary' => 500000.00,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active'
            ],
            [
                'first_name' => 'Marie',
                'last_name' => 'Razafindrabe',
                'email' => 'marie.razafindrabe@salama.mg',
                'phone' => '034 23 456 78',
                'role' => 'nurse',
                'specialization' => 'Soins intensifs',
                'license_number' => 'NUR001',
                'hire_date' => '2023-03-20',
                'salary' => 350000.00,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active'
            ],
            [
                'first_name' => 'Pierre',
                'last_name' => 'Rakotoarisoa',
                'email' => 'pierre.rakotoarisoa@salama.mg',
                'phone' => '034 34 567 89',
                'role' => 'pharmacist',
                'specialization' => 'Pharmacie clinique',
                'license_number' => 'PHM001',
                'hire_date' => '2023-02-10',
                'salary' => 400000.00,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active'
            ],
            [
                'first_name' => 'Sophie',
                'last_name' => 'Ravelonarivo',
                'email' => 'sophie.ravelonarivo@salama.mg',
                'phone' => '034 45 678 90',
                'role' => 'receptionist',
                'specialization' => 'Accueil',
                'license_number' => 'REC001',
                'hire_date' => '2023-04-05',
                'salary' => 250000.00,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active'
            ]
        ];

        foreach ($staff as $person) {
            Staff::create($person);
        }

        $this->command->info('Test medicines and staff data seeded successfully!');
        $this->command->info('Medicines: ' . count($medicines));
        $this->command->info('Staff: ' . count($staff));
    }
}
