<?php

namespace Database\Seeders;

use App\Models\Doctor;
use Illuminate\Database\Seeder;

class DoctorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $doctors = [
            [
                'name' => 'Dr. Jean Razafindrabe',
                'specialty' => 'Médecine générale',
                'email' => 'jean.razafindrabe@salama.mg',
                'phone' => '+261 32 45 678 90',
                'address' => 'Antananarivo, Madagascar',
                'license_number' => 'MED-2024-001',
                'consultation_fee' => 25000.00,
                'gender' => 'M',
                'availability' => json_encode([
                    'monday' => ['08:00', '17:00'],
                    'tuesday' => ['08:00', '17:00'],
                    'wednesday' => ['08:00', '17:00'],
                    'thursday' => ['08:00', '17:00'],
                    'friday' => ['08:00', '17:00']
                ])
            ],
            [
                'name' => 'Dr. Marie Rakotoarisoa',
                'specialty' => 'Cardiologie',
                'email' => 'marie.rakotoarisoa@salama.mg',
                'phone' => '+261 33 12 345 67',
                'address' => 'Antananarivo, Madagascar',
                'license_number' => 'MED-2024-002',
                'consultation_fee' => 50000.00,
                'gender' => 'F',
                'availability' => json_encode([
                    'monday' => ['09:00', '17:00'],
                    'tuesday' => ['09:00', '17:00'],
                    'wednesday' => ['09:00', '17:00'],
                    'thursday' => ['09:00', '17:00'],
                    'friday' => ['09:00', '17:00']
                ])
            ],
            [
                'name' => 'Dr. Andry Rabe',
                'specialty' => 'Pédiatrie',
                'email' => 'andry.rabe@salama.mg',
                'phone' => '+261 34 56 789 01',
                'address' => 'Antananarivo, Madagascar',
                'license_number' => 'MED-2024-003',
                'consultation_fee' => 30000.00,
                'gender' => 'M',
                'availability' => json_encode([
                    'monday' => ['08:00', '16:00'],
                    'tuesday' => ['08:00', '16:00'],
                    'wednesday' => ['08:00', '16:00'],
                    'thursday' => ['08:00', '16:00'],
                    'friday' => ['08:00', '16:00']
                ])
            ],
            [
                'name' => 'Dr. Sophie Rasolondrainy',
                'specialty' => 'Gynécologie',
                'email' => 'sophie.rasolondrainy@salama.mg',
                'phone' => '+261 33 98 765 43',
                'address' => 'Antananarivo, Madagascar',
                'license_number' => 'MED-2024-004',
                'consultation_fee' => 40000.00,
                'gender' => 'F',
                'availability' => json_encode([
                    'monday' => ['10:00', '18:00'],
                    'tuesday' => ['10:00', '18:00'],
                    'wednesday' => ['10:00', '18:00'],
                    'thursday' => ['10:00', '18:00'],
                    'friday' => ['10:00', '18:00']
                ])
            ]
        ];

        foreach ($doctors as $doctor) {
            Doctor::create($doctor);
        }

        $this->command->info('Doctors seeded successfully!');
    }
}
