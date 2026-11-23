<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        if (User::where('role', 'superadmin')->exists()) {
            $this->command->info('Un superadministrateur existe déjà. Aucun compte créé.');
            return;
        }

        $email = strtolower(trim(env('SUPERADMIN_EMAIL', 'madascripttritor@salama.com')));
        $password = env('SUPERADMIN_PASSWORD', 'a61612626196230f864a28bc');

        if ($email === '' || $password === '') {
            $this->command->error('SUPERADMIN_EMAIL et SUPERADMIN_PASSWORD doivent être configurés.');
            return;
        }

        User::create([
            'name' => env('SUPERADMIN_NAME', 'Super Admin'),
            'email' => $email,
            'password' => Hash::make($password),
            'role' => 'superadmin',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        $this->command->info('Superadministrateur créé avec succès.');
        $this->command->warn("Email : {$email}");
        $this->command->warn('Mot de passe : ' . $password);
    }
}
