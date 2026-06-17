<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Patient;
use App\Models\Doctor;
use App\Models\Consultation;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Créer l'utilisateur administrateur
        User::factory()->create([
            'name' => 'Admin Salama',
            'email' => 'admin@salama.mg',
        ]);

        // Appeler les seeders dans le bon ordre
        $this->call([
            // Données de base
            PatientSeeder::class,
            DoctorSeeder::class,
            StaffSeeder::class,
            
            // Consultations et diagnostics
            ConsultationSeeder::class,
            DiagnosisSeeder::class,
            VitalSignSeeder::class,
            LaboratoryTestSeeder::class,
            PrescriptionSeeder::class,
            VaccinationSeeder::class,
            
            // Services et produits
            ServiceSeeder::class,
            MedicineSeeder::class,
            RealMedicinesSeeder::class,
            MedicineMassSeeder::class,
            InventorySeeder::class,
            
            // Rendez-vous et factures
            AppointmentSeeder::class,
            InvoiceSeeder::class,
        ]);

        $this->command->info('Database seeded successfully!');
    }
}
