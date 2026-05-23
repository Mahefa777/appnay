<?php

namespace Database\Seeders;

use App\Models\Prescription;
use App\Models\Patient;
use App\Models\Doctor;
use App\Models\Consultation;
use Illuminate\Database\Seeder;

class PrescriptionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all();
        $doctors = Doctor::all();
        $consultations = Consultation::all();

        $prescriptions = [
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->first()->id,
                'consultation_id' => $consultations->first()->id,
                'prescription_date' => now()->subDays(10),
                'medicines' => json_encode([
                    [
                        'name' => 'Paracétamol 500mg',
                        'dosage' => '1 comprimé',
                        'frequency' => '3 fois par jour',
                        'duration' => '5 jours',
                        'instructions' => 'Prendre après les repas'
                    ],
                    [
                        'name' => 'Amoxicilline 1g',
                        'dosage' => '1 comprimé',
                        'frequency' => '2 fois par jour',
                        'duration' => '7 jours',
                        'instructions' => 'Prendre à jeun'
                    ]
                ]),
                'instructions' => 'Prendre les médicaments régulièrement et boire beaucoup d\'eau',
                'status' => 'active',
                'valid_until' => now()->addDays(30)
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'consultation_id' => $consultations->skip(1)->first()->id,
                'prescription_date' => now()->subDays(5),
                'medicines' => json_encode([
                    [
                        'name' => 'Ventoline',
                        'dosage' => '2 bouffées',
                        'frequency' => 'En cas de crise',
                        'duration' => 'Continu',
                        'instructions' => 'Inhaler lentement et profondément'
                    ]
                ]),
                'instructions' => 'Utiliser uniquement en cas de crise d\'asthme',
                'status' => 'active',
                'valid_until' => now()->addDays(60)
            ],
            [
                'patient_id' => $patients->skip(2)->first()->id,
                'doctor_id' => $doctors->first()->id,
                'consultation_id' => $consultations->skip(2)->first()->id,
                'prescription_date' => now()->subDays(15),
                'medicines' => json_encode([
                    [
                        'name' => 'Metformine 850mg',
                        'dosage' => '1 comprimé',
                        'frequency' => '2 fois par jour',
                        'duration' => 'Continu',
                        'instructions' => 'Prendre pendant les repas'
                    ]
                ]),
                'instructions' => 'Surveiller la glycémie régulièrement',
                'status' => 'active',
                'valid_until' => now()->addDays(90)
            ]
        ];

        foreach ($prescriptions as $prescription) {
            Prescription::create($prescription);
        }

        $this->command->info('Prescriptions seeded successfully!');
    }
}
