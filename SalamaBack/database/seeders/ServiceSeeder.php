<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $services = [
            [
                'name' => 'Consultation générale',
                'description' => 'Consultation médicale générale pour tous types de problèmes',
                'price' => 25000,
                'category' => 'Consultation',
                'duration_minutes' => 30,
                'is_active' => true
            ],
            [
                'name' => 'Consultation cardiologique',
                'description' => 'Consultation spécialisée en cardiologie',
                'price' => 50000,
                'category' => 'Spécialité',
                'duration_minutes' => 45,
                'is_active' => true
            ],
            [
                'name' => 'Consultation pédiatrique',
                'description' => 'Consultation pour enfants et adolescents',
                'price' => 30000,
                'category' => 'Spécialité',
                'duration_minutes' => 30,
                'is_active' => true
            ],
            [
                'name' => 'Analyse sanguine complète',
                'description' => 'Bilan sanguin complet avec NFS',
                'price' => 15000,
                'category' => 'Laboratoire',
                'duration_minutes' => 15,
                'is_active' => true
            ],
            [
                'name' => 'Radiographie thoracique',
                'description' => 'Radio des poumons et cœur',
                'price' => 35000,
                'category' => 'Imagerie',
                'duration_minutes' => 20,
                'is_active' => true
            ],
            [
                'name' => 'Échographie abdominale',
                'description' => 'Échographie des organes abdominaux',
                'price' => 45000,
                'category' => 'Imagerie',
                'duration_minutes' => 30,
                'is_active' => true
            ],
            [
                'name' => 'Vaccination',
                'description' => 'Administration de vaccins',
                'price' => 10000,
                'category' => 'Prévention',
                'duration_minutes' => 15,
                'is_active' => true
            ],
            [
                'name' => 'Consultation gynécologique',
                'description' => 'Consultation spécialisée en gynécologie',
                'price' => 40000,
                'category' => 'Spécialité',
                'duration_minutes' => 30,
                'is_active' => true
            ]
        ];

        foreach ($services as $service) {
            Service::create($service);
        }

        $this->command->info('Services seeded successfully!');
    }
}
