<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = strtolower(trim((string) env('SUPERADMIN_EMAIL', 'madascripttritor@salama.com')));
        $password = (string) env('SUPERADMIN_PASSWORD', 'a61612626196230f864a28bc');
        $name = trim((string) env('SUPERADMIN_NAME', 'Super Admin')) ?: 'Super Admin';

        if ($email === '' || $password === '') {
            $this->command?->error('SUPERADMIN_EMAIL et SUPERADMIN_PASSWORD doivent être configurés.');
            return;
        }

        $superadmin = User::withTrashed()->where('email', $email)->first();

        if ($superadmin) {
            $superadmin->forceFill([
                'name' => $name,
                'password' => Hash::make($password),
                'role' => 'superadmin',
                'is_active' => true,
                'email_verified_at' => now(),
            ]);
            $superadmin->deleted_at = null;
            $superadmin->save();
        } else {
            $superadmin = User::create([
                'name' => $name,
                'email' => $email,
                'password' => Hash::make($password),
                'role' => 'superadmin',
                'is_active' => true,
                'email_verified_at' => now(),
            ]);
        }

        if (!$superadmin->exists) {
            $this->command?->error('Impossible de créer le superadministrateur.');
            return;
        }

        $this->command?->info('Superadministrateur par défaut vérifié/créé avec succès.');
        $this->command?->info("Email configuré : {$email}");
    }
}
