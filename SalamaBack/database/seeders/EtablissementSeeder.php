<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EtablissementSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('etablissements')->insert([
            'nom' => 'Centre Médical Salama',
            'email' => 'salama@centre.mg',
            'password' => '$2y$12$ZNgF54aYkMMFDzgVLVlupOTGp7wwGqs8cjcCpjuuclLRSFauhnmuy', // bcrypt('salama2026')
            'telephone' => null,
            'adresse' => null,
            'ville' => 'Antananarivo',
            'logo' => null,
            'is_active' => 1,
            'premier_acces' => 0,
            'token_permanent' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
