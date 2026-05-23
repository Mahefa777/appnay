<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Appointment;
use App\Models\Patient;
use App\Models\Doctor;

class AppointmentSeeder extends Seeder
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

        // Créer des rendez-vous de test
        $appointments = [
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->first()->id,
                'appointment_date' => now()->addDays(1)->format('Y-m-d'),
                'appointment_time' => '09:00',
                'status' => 'scheduled',
                'reason' => 'Consultation générale',
                'consultation_fee' => 25000,
                'payment_status' => 'pending'
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'doctor_id' => $doctors->first()->id,
                'appointment_date' => now()->addDays(2)->format('Y-m-d'),
                'appointment_time' => '10:30',
                'status' => 'confirmed',
                'reason' => 'Suivi médical',
                'consultation_fee' => 25000,
                'payment_status' => 'paid'
            ],
            [
                'patient_id' => $patients->skip(2)->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'appointment_date' => now()->format('Y-m-d'),
                'appointment_time' => '14:00',
                'status' => 'completed',
                'reason' => 'Examen de routine',
                'consultation_fee' => 30000,
                'payment_status' => 'paid'
            ],
            [
                'patient_id' => $patients->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'appointment_date' => now()->addDays(3)->format('Y-m-d'),
                'appointment_time' => '11:00',
                'status' => 'scheduled',
                'reason' => 'Consultation spécialisée',
                'consultation_fee' => 50000,
                'payment_status' => 'pending'
            ],
            [
                'patient_id' => $patients->skip(1)->first()->id,
                'doctor_id' => $doctors->skip(1)->first()->id,
                'appointment_date' => now()->addDays(4)->format('Y-m-d'),
                'appointment_time' => '15:30',
                'status' => 'scheduled',
                'reason' => 'Vaccination',
                'consultation_fee' => 15000,
                'payment_status' => 'pending'
            ]
        ];

        foreach ($appointments as $appointment) {
            Appointment::create($appointment);
        }

        $this->command->info('Appointments seeded successfully!');
    }
}
