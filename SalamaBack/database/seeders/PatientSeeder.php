<?php

namespace Database\Seeders;

use App\Models\Patient;
use Illuminate\Database\Seeder;

class PatientSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = [
            [
                'name' => 'Jean Dupont',
                'date_of_birth' => '1985-03-15',
                'gender' => 'M',
                'phone' => '+261 32 45 678 90',
                'address' => 'Antananarivo, Madagascar',
                'email' => 'jean.dupont@example.com',
                'medical_history' => 'Hypertension légère',
                'allergies' => 'Pénicilline',
                'blood_type' => 'A+'
            ],
            [
                'name' => 'Marie Martin',
                'date_of_birth' => '1992-07-22',
                'gender' => 'F',
                'phone' => '+261 33 12 345 67',
                'address' => 'Antananarivo, Madagascar',
                'email' => 'marie.martin@example.com',
                'medical_history' => 'Asthme léger',
                'allergies' => 'Aucune',
                'blood_type' => 'O+'
            ],
            [
                'name' => 'Pierre Durand',
                'date_of_birth' => '1978-11-08',
                'gender' => 'M',
                'phone' => '+261 34 56 789 01',
                'address' => 'Antananarivo, Madagascar',
                'email' => 'pierre.durand@example.com',
                'medical_history' => 'Diabète de type 2',
                'allergies' => 'Aucune',
                'blood_type' => 'B+'
            ],
            [
                'name' => 'Sophie Rabe',
                'date_of_birth' => '1995-02-14',
                'gender' => 'F',
                'phone' => '+261 33 98 765 43',
                'address' => 'Antananarivo, Madagascar',
                'email' => 'sophie.rabe@example.com',
                'medical_history' => 'Migraines occasionnelles',
                'allergies' => 'Pollens',
                'blood_type' => 'AB+'
            ],
            [
                'name' => 'Andry Razafindrabe',
                'date_of_birth' => '1980-09-30',
                'gender' => 'M',
                'phone' => '+261 32 11 223 44',
                'address' => 'Antananarivo, Madagascar',
                'email' => 'andry.razafindrabe@example.com',
                'medical_history' => 'Problèmes cardiaques',
                'allergies' => 'Aucune',
                'blood_type' => 'A-'
            ]
        ];

        foreach ($patients as $patient) {
            Patient::create($patient);
        }

        $this->command->info('Patients seeded successfully!');
    }
}
