<?php

namespace Database\Seeders;

use App\Models\VitalSign;
use App\Models\Patient;
use App\Models\Consultation;
use Illuminate\Database\Seeder;

class VitalSignSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all();
        $consultations = Consultation::all();

        $vitalSigns = [
            [
                'patient_id' => $patients->first()->id,
                'consultation_id' => $consultations->first()->id,
                'measured_at' => now()->subDays(10),
                'blood_pressure_systolic' => 120,
                'blood_pressure_diastolic' => 80,
                'heart_rate' => 72,
                'temperature' => 36.8,
                'weight' => 75.5,
                'height' => 175,
                'oxygen_saturation' => 98,
                'notes' => 'Signes vitaux normaux'
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'consultation_id' => $consultations->skip(1)->first()->id,
                'measured_at' => now()->subDays(5),
                'blood_pressure_systolic' => 135,
                'blood_pressure_diastolic' => 85,
                'heart_rate' => 78,
                'temperature' => 37.2,
                'weight' => 62.3,
                'height' => 165,
                'oxygen_saturation' => 97,
                'notes' => 'Légère hypertension'
            ],
            [
                'patient_id' => $patients->skip(2)->first()->id,
                'consultation_id' => $consultations->skip(2)->first()->id,
                'measured_at' => now()->subDays(15),
                'blood_pressure_systolic' => 140,
                'blood_pressure_diastolic' => 90,
                'heart_rate' => 80,
                'temperature' => 36.5,
                'weight' => 85.2,
                'height' => 170,
                'oxygen_saturation' => 96,
                'notes' => 'Hypertension modérée'
            ],
            [
                'patient_id' => $patients->skip(3)->first()->id,
                'consultation_id' => $consultations->skip(3)->first()->id,
                'measured_at' => now()->subDays(2),
                'blood_pressure_systolic' => 110,
                'blood_pressure_diastolic' => 70,
                'heart_rate' => 68,
                'temperature' => 36.9,
                'weight' => 58.7,
                'height' => 162,
                'oxygen_saturation' => 99,
                'notes' => 'Signes vitaux excellents'
            ]
        ];

        foreach ($vitalSigns as $vitalSign) {
            VitalSign::create($vitalSign);
        }

        $this->command->info('Vital signs seeded successfully!');
    }
}
