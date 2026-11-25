<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\SuperAdminSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SuperAdminSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_creates_default_superadmin(): void
    {
        putenv('SUPERADMIN_EMAIL=madascripttritor@salama.com');
        putenv('SUPERADMIN_PASSWORD=a61612626196230f864a28bc');
        putenv('SUPERADMIN_NAME=Super Admin');

        (new SuperAdminSeeder())->run();

        $user = User::where('email', 'madascripttritor@salama.com')->firstOrFail();

        $this->assertSame('superadmin', $user->role);
        $this->assertTrue((bool) $user->is_active);
        $this->assertTrue(Hash::check('a61612626196230f864a28bc', $user->password));
    }

    public function test_seeder_repairs_existing_superadmin(): void
    {
        putenv('SUPERADMIN_EMAIL=madascripttritor@salama.com');
        putenv('SUPERADMIN_PASSWORD=a61612626196230f864a28bc');

        $user = User::factory()->create([
            'name' => 'Ancien nom',
            'email' => 'madascripttritor@salama.com',
            'password' => Hash::make('ancien-mot-de-passe'),
            'role' => 'nurse',
            'is_active' => false,
        ]);

        (new SuperAdminSeeder())->run();

        $user->refresh();

        $this->assertSame('superadmin', $user->role);
        $this->assertTrue((bool) $user->is_active);
        $this->assertTrue(Hash::check('a61612626196230f864a28bc', $user->password));
    }

    public function test_default_superadmin_can_login(): void
    {
        putenv('SUPERADMIN_EMAIL=madascripttritor@salama.com');
        putenv('SUPERADMIN_PASSWORD=a61612626196230f864a28bc');

        (new SuperAdminSeeder())->run();

        $response = $this->postJson('/api/auth/login', [
            'email' => 'madascripttritor@salama.com',
            'password' => 'a61612626196230f864a28bc',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.role', 'superadmin')
            ->assertJsonStructure(['data' => ['token']]);

        $this->postJson('/api/auth/login', [
            'email' => 'madascripttritor@salama.com',
            'password' => 'wrong-password',
        ])->assertUnauthorized()
            ->assertJsonPath('success', false);
    }
}
