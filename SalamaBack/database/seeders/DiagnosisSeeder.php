<?php

namespace Database\Seeders;

use App\Models\Diagnosis;
use App\Models\Patient;
use App\Models\Doctor;
use App\Models\Consultation;
use Illuminate\Database\Seeder;

class DiagnosisSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all();
        $doctors = Doctor::all();
        $consultations = Consultation::all();

        $diagnoses = [
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->first()->id,
                'consultation_id' => $consultations->first()->id,
                'diagnosis_code' => 'I10',
                'diagnosis_name' => 'Hypertension essentielle (primaire)',
                'description' => 'Pression artérielle élevée sans cause identifiable',
                'severity' => 'moderate',
                'status' => 'active',
                'diagnosis_date' => now()->subDays(10),
                'treatment_plan' => 'Modification du mode de vie, médicaments antihypertenseurs, surveillance régulière',
                'notes' => 'Patient à suivre tous les 3 mois'
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'consultation_id' => $consultations->skip(1)->first()->id,
                'diagnosis_code' => 'J45.9',
                'diagnosis_name' => 'Asthme, sans précision',
                'description' => 'Maladie inflammatoire chronique des voies respiratoires',
                'severity' => 'mild',
                'status' => 'active',
                'diagnosis_date' => now()->subDays(5),
                'treatment_plan' => 'Bronchodilatateurs, corticoïdes inhalés, évitement des déclencheurs',
                'notes' => 'Éviter les allergènes connus'
            ],
            [
                'patient_id' => $patients->skip(2)->first()->id,
                'doctor_id' => $doctors->first()->id,
                'consultation_id' => $consultations->skip(2)->first()->id,
                'diagnosis_code' => 'E11.9',
                'diagnosis_name' => 'Diabète sucré de type 2 : sans complications',
                'description' => 'Trouble métabolique caractérisé par une hyperglycémie chronique',
                'severity' => 'moderate',
                'status' => 'chronic',
                'diagnosis_date' => now()->subDays(15),
                'treatment_plan' => 'Médicaments antidiabétiques oraux, régime alimentaire, exercice physique',
                'notes' => 'Surveillance de la glycémie 4 fois par jour'
            ],
            [
                'patient_id' => $patients->skip(3)->first()->id,
                'doctor_id' => $doctors->skip(2)->first()->id,
                'consultation_id' => $consultations->skip(3)->first()->id,
                'diagnosis_code' => 'G43.9',
                'diagnosis_name' => 'Migraine, sans précision',
                'description' => 'Céphalées récurrentes souvent accompagnées de symptômes visuels',
                'severity' => 'mild',
                'status' => 'active',
                'diagnosis_date' => now()->subDays(2),
                'treatment_plan' => 'Triptans, anti-inflammatoires, prévention des déclencheurs',
                'notes' => 'Identifier et éviter les déclencheurs personnels'
            ]
        ];

        foreach ($diagnoses as $diagnosis) {
            Diagnosis::create($diagnosis);
        }

        $this->command->info('Diagnoses seeded successfully!');
    }
}
