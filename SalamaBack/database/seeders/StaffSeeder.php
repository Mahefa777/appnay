<?php

namespace Database\Seeders;

use App\Models\Staff;
use Illuminate\Database\Seeder;

class StaffSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $staffMembers = [
            [
                'first_name' => 'Jean',
                'last_name' => 'Razafindrabe',
                'email' => 'jean.razafindrabe@salama.mg',
                'phone' => '+261 32 45 678 90',
                'role' => 'doctor',
                'specialization' => 'Médecine générale',
                'license_number' => 'MED-2024-001',
                'hire_date' => '2024-01-15',
                'salary' => 800000,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active',
                'working_hours' => json_encode([
                    'monday' => ['08:00', '17:00'],
                    'tuesday' => ['08:00', '17:00'],
                    'wednesday' => ['08:00', '17:00'],
                    'thursday' => ['08:00', '17:00'],
                    'friday' => ['08:00', '17:00']
                ])
            ],
            [
                'first_name' => 'Marie',
                'last_name' => 'Rakotoarisoa',
                'email' => 'marie.rakotoarisoa@salama.mg',
                'phone' => '+261 33 12 345 67',
                'role' => 'nurse',
                'specialization' => 'Soins infirmiers',
                'license_number' => 'NUR-2024-001',
                'hire_date' => '2024-02-01',
                'salary' => 400000,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active',
                'working_hours' => json_encode([
                    'monday' => ['07:00', '19:00'],
                    'tuesday' => ['07:00', '19:00'],
                    'wednesday' => ['07:00', '19:00'],
                    'thursday' => ['07:00', '19:00'],
                    'friday' => ['07:00', '19:00']
                ])
            ],
            [
                'first_name' => 'Andry',
                'last_name' => 'Rabe',
                'email' => 'andry.rabe@salama.mg',
                'phone' => '+261 34 56 789 01',
                'role' => 'receptionist',
                'specialization' => 'Accueil',
                'license_number' => null,
                'hire_date' => '2024-03-01',
                'salary' => 250000,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active',
                'working_hours' => json_encode([
                    'monday' => ['08:00', '16:00'],
                    'tuesday' => ['08:00', '16:00'],
                    'wednesday' => ['08:00', '16:00'],
                    'thursday' => ['08:00', '16:00'],
                    'friday' => ['08:00', '16:00']
                ])
            ],
            [
                'first_name' => 'Sitraka',
                'last_name' => 'Rasolondrainy',
                'email' => 'sitraka.rasolondrainy@salama.mg',
                'phone' => '+261 33 98 765 43',
                'role' => 'pharmacist',
                'specialization' => 'Pharmacie',
                'license_number' => 'PHA-2024-001',
                'hire_date' => '2024-01-20',
                'salary' => 600000,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active',
                'working_hours' => json_encode([
                    'monday' => ['09:00', '17:00'],
                    'tuesday' => ['09:00', '17:00'],
                    'wednesday' => ['09:00', '17:00'],
                    'thursday' => ['09:00', '17:00'],
                    'friday' => ['09:00', '17:00']
                ])
            ],
            [
                'first_name' => 'Lala',
                'last_name' => 'Ramanantsoa',
                'email' => 'lala.ramanantsoa@salama.mg',
                'phone' => '+261 32 11 223 44',
                'role' => 'technician',
                'specialization' => 'Laboratoire',
                'license_number' => 'LAB-2024-001',
                'hire_date' => '2024-02-15',
                'salary' => 450000,
                'address' => 'Antananarivo, Madagascar',
                'status' => 'active',
                'working_hours' => json_encode([
                    'monday' => ['08:00', '16:00'],
                    'tuesday' => ['08:00', '16:00'],
                    'wednesday' => ['08:00', '16:00'],
                    'thursday' => ['08:00', '16:00'],
                    'friday' => ['08:00', '16:00']
                ])
            ]
        ];

        foreach ($staffMembers as $staff) {
            Staff::create($staff);
        }

        $this->command->info('Staff seeded successfully!');
    }
}
