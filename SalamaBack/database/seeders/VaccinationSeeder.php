<?php

namespace Database\Seeders;

use App\Models\Vaccination;
use App\Models\Patient;
use App\Models\Doctor;
use Illuminate\Database\Seeder;

class VaccinationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all();
        $doctors = Doctor::all();

        $vaccinations = [
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->first()->id,
                'vaccine_name' => 'Vaccin COVID-19 Pfizer',
                'vaccine_type' => 'ARNm',
                'vaccination_date' => now()->subMonths(6),
                'next_dose_date' => now()->subMonths(5),
                'dose_number' => 1,
                'total_doses' => 2,
                'batch_number' => 'PF123456',
                'notes' => 'Première dose bien tolérée',
                'status' => 'administered'
            ],
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->first()->id,
                'vaccine_name' => 'Vaccin COVID-19 Pfizer',
                'vaccine_type' => 'ARNm',
                'vaccination_date' => now()->subMonths(5),
                'next_dose_date' => null,
                'dose_number' => 2,
                'total_doses' => 2,
                'batch_number' => 'PF123457',
                'notes' => 'Deuxième dose complète',
                'status' => 'administered'
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'vaccine_name' => 'Vaccin Hépatite B',
                'vaccine_type' => 'Recombinant',
                'vaccination_date' => now()->subMonths(3),
                'next_dose_date' => now()->subMonths(2),
                'dose_number' => 1,
                'total_doses' => 3,
                'batch_number' => 'HB789012',
                'notes' => 'Première dose du schéma vaccinal',
                'status' => 'administered'
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'vaccine_name' => 'Vaccin Hépatite B',
                'vaccine_type' => 'Recombinant',
                'vaccination_date' => now()->subMonths(2),
                'next_dose_date' => now()->subMonths(1),
                'dose_number' => 2,
                'total_doses' => 3,
                'batch_number' => 'HB789013',
                'notes' => 'Deuxième dose sans effet secondaire',
                'status' => 'administered'
            ],
            [
                'patient_id' => $patients->skip(2)->first()->id,
                'doctor_id' => $doctors->first()->id,
                'vaccine_name' => 'Vaccin Grippe Saisonnière',
                'vaccine_type' => 'Inactivé',
                'vaccination_date' => now()->subMonths(1),
                'next_dose_date' => now()->addMonths(11),
                'dose_number' => 1,
                'total_doses' => 1,
                'batch_number' => 'FL345678',
                'notes' => 'Vaccin annuel contre la grippe',
                'status' => 'administered'
            ],
            [
                'patient_id' => $patients->skip(3)->first()->id,
                'doctor_id' => $doctors->skip(2)->first()->id,
                'vaccine_name' => 'Vaccin Tétanos',
                'vaccine_type' => 'Toxoïde',
                'vaccination_date' => now()->subWeeks(2),
                'next_dose_date' => now()->addYears(9),
                'dose_number' => 1,
                'total_doses' => 1,
                'batch_number' => 'TT901234',
                'notes' => 'Rappel tétanos recommandé',
                'status' => 'administered'
            ]
        ];

        foreach ($vaccinations as $vaccination) {
            Vaccination::create($vaccination);
        }

        $this->command->info('Vaccinations seeded successfully!');
    }
}
