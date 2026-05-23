<?php

namespace Database\Factories;

use App\Models\Pharmacy;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Pharmacy>
 */
class PharmacyFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nom' => $this->faker->company() . ' Pharmacy',
            'description' => $this->faker->sentence(10),
            'pharmacien_id' => null,
            'telephone' => $this->faker->phoneNumber(),
            'email' => $this->faker->companyEmail(),
            'adresse' => $this->faker->address(),
            'heures_ouverture' => json_encode([
                'Lundi' => ['ouvert' => true, 'ouverture' => '08:00', 'fermeture' => '18:00'],
                'Mardi' => ['ouvert' => true, 'ouverture' => '08:00', 'fermeture' => '18:00'],
                'Mercredi' => ['ouvert' => true, 'ouverture' => '08:00', 'fermeture' => '18:00'],
                'Jeudi' => ['ouvert' => true, 'ouverture' => '08:00', 'fermeture' => '18:00'],
                'Vendredi' => ['ouvert' => true, 'ouverture' => '08:00', 'fermeture' => '18:00'],
                'Samedi' => ['ouvert' => true, 'ouverture' => '08:00', 'fermeture' => '12:00'],
                'Dimanche' => ['ouvert' => false, 'ouverture' => '08:00', 'fermeture' => '12:00'],
            ]),
            'actif' => true,
        ];
    }
}
