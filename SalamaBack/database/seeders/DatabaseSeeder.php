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

        // Créer le superadmin par défaut
        User::factory()->create([
            'name'     => 'Super Admin',
            'email'    => 'madascripttritor@salama.com',
            'password' => bcrypt('inconnue6'),
            'role'     => 'superadmin',
            'is_active'=> true,
        ]);

        // Appeler les seeders dans le bon ordre
        $this->call([
            SubscriptionPlanSeeder::class,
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
            
            // Produits pharmaceutiques (le catalogue tarifaire est géré par
            // StandardServicesSeeder — voir onglet Paramètres → Tarifs)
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
