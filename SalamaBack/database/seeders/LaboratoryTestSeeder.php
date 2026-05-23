<?php

namespace Database\Seeders;

use App\Models\LaboratoryTest;
use App\Models\Patient;
use App\Models\Doctor;
use App\Models\Consultation;
use Illuminate\Database\Seeder;

class LaboratoryTestSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all();
        $doctors = Doctor::all();
        $consultations = Consultation::all();

        $laboratoryTests = [
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->first()->id,
                'consultation_id' => $consultations->first()->id,
                'test_name' => 'NFS (Numération Formule Sanguine)',
                'description' => 'Analyse complète des cellules sanguines',
                'test_date' => now()->subDays(10),
                'result_date' => now()->subDays(9),
                'status' => 'completed',
                'results' => json_encode([
                    'globules_rouges' => '4.8 T/L',
                    'globules_blancs' => '7.2 G/L',
                    'plaquettes' => '280 G/L',
                    'hemoglobine' => '14.5 g/dL',
                    'hematocrite' => '43%',
                    'interpretation' => 'Résultats dans les limites normales'
                ]),
                'notes' => 'Aucune anomalie détectée'
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'consultation_id' => $consultations->skip(1)->first()->id,
                'test_name' => 'Glycémie à jeun',
                'description' => 'Mesure du taux de sucre dans le sang',
                'test_date' => now()->subDays(5),
                'result_date' => now()->subDays(4),
                'status' => 'completed',
                'results' => json_encode([
                    'glycemie' => '1.35 g/L',
                    'hba1c' => '7.2%',
                    'interpretation' => 'Diabète mal contrôlé'
                ]),
                'notes' => 'Nécessite ajustement du traitement'
            ],
            [
                'patient_id' => $patients->skip(2)->first()->id,
                'doctor_id' => $doctors->first()->id,
                'consultation_id' => $consultations->skip(2)->first()->id,
                'test_name' => 'Bilan lipidique',
                'description' => 'Analyse des lipides dans le sang',
                'test_date' => now()->subDays(15),
                'result_date' => now()->subDays(14),
                'status' => 'completed',
                'results' => json_encode([
                    'cholesterol_total' => '2.3 g/L',
                    'hdl' => '0.45 g/L',
                    'ldl' => '1.55 g/L',
                    'triglycerides' => '1.8 g/L',
                    'interpretation' => 'Dyslipidémie modérée'
                ]),
                'notes' => 'Recommandé régime et exercice'
            ],
            [
                'patient_id' => $patients->skip(3)->first()->id,
                'doctor_id' => $doctors->skip(2)->first()->id,
                'consultation_id' => $consultations->skip(3)->first()->id,
                'test_name' => 'Test d\'allergie',
                'description' => 'Test cutané pour allergènes courants',
                'test_date' => now()->subDays(2),
                'result_date' => now()->subDays(1),
                'status' => 'completed',
                'results' => json_encode([
                    'pollens' => 'Positif (+++)',
                    'acariens' => 'Négatif',
                    'poils_animaux' => 'Négatif',
                    'aliments' => 'Négatif',
                    'interpretation' => 'Allergie aux pollens confirmée'
                ]),
                'notes' => 'Éviter exposition aux pollens'
            ],
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->first()->id,
                'consultation_id' => null,
                'test_name' => 'Radiographie thoracique',
                'description' => 'Examen radiologique des poumons',
                'test_date' => now()->subDays(8),
                'result_date' => now()->subDays(7),
                'status' => 'completed',
                'results' => json_encode([
                    'resultat' => 'Normal',
                    'poumons' => 'Clairs sans foyer',
                    'cœur' => 'Silhouette cardiaque normale',
                    'interpretation' => 'Aucune anomalie pulmonaire'
                ]),
                'notes' => 'Examen de contrôle dans 6 mois'
            ]
        ];

        foreach ($laboratoryTests as $laboratoryTest) {
            LaboratoryTest::create($laboratoryTest);
        }

        $this->command->info('Laboratory tests seeded successfully!');
    }
}
