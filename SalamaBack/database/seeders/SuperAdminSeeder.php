<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'madascripttritor@salama.com'],
            [
                'name'     => 'Super Admin',
                'password' => Hash::make('inconnue6'),
                'role'     => 'superadmin',
                'is_active'=> true,
                'email_verified_at' => now(),
            ]
        );
        $this->command->info('Superadmin created/updated successfully!');
    }
}
