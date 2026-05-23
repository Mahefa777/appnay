<?php

namespace Database\Seeders;

use App\Models\Consultation;
use App\Models\Patient;
use App\Models\Doctor;
use Illuminate\Database\Seeder;

class ConsultationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $patients = Patient::all();
        $doctors = Doctor::all();

        if ($patients->isEmpty() || $doctors->isEmpty()) {
            $this->command->warn('No patients or doctors found. Please run PatientSeeder and DoctorSeeder first.');
            return;
        }

        $consultations = [
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->first()->id,
                'consultation_date' => now()->subDays(2)->format('Y-m-d'),
                'consultation_time' => '10:00',
                'reason' => 'Consultation générale',
                'symptoms' => 'Fatigue légère, maux de tête',
                'diagnosis' => 'État de santé normal avec fatigue légère',
                'treatment' => 'Repos et hydratation, paracétamol si nécessaire',
                'notes' => 'Patient stable, recommandé suivi dans 1 mois',
                'next_follow_up' => now()->addDays(28)->format('Y-m-d'),
                'status' => 'completed',
                'consultation_fee' => 25000,
                'payment_status' => 'paid'
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'consultation_date' => now()->subDays(1)->format('Y-m-d'),
                'consultation_time' => '14:30',
                'reason' => 'Contrôle cardiaque',
                'symptoms' => 'Palpitations occasionnelles',
                'diagnosis' => 'Tachycardie bénigne',
                'treatment' => 'Bêtabloquants à faible dose',
                'notes' => 'Surveillance régulière recommandée',
                'next_follow_up' => now()->addDays(30)->format('Y-m-d'),
                'status' => 'completed',
                'consultation_fee' => 50000,
                'payment_status' => 'paid'
            ],
            [
                'patient_id' => $patients->skip(2)->first()->id,
                'doctor_id' => $doctors->skip(2)->first()->id,
                'consultation_date' => now()->format('Y-m-d'),
                'consultation_time' => '09:00',
                'reason' => 'Examen pédiatrique',
                'symptoms' => 'Fièvre légère',
                'diagnosis' => 'Infection virale légère',
                'treatment' => 'Antipyrétiques, surveillance température',
                'notes' => 'Parents informés des signes d\'alerte',
                'next_follow_up' => now()->addDays(2)->format('Y-m-d'),
                'status' => 'completed',
                'consultation_fee' => 30000,
                'payment_status' => 'paid'
            ]
        ];

        foreach ($consultations as $consultation) {
            Consultation::create($consultation);
        }

        $this->command->info('Consultations seeded successfully!');
    }
}
