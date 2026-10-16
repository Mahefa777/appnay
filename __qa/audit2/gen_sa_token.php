<?php
// gen_sa_token.php - generate a Sanctum token for the superadmin (admin@salama.mg / password)
require 'D:/www/Rossini/SalamaBack/vendor/autoload.php';
$app = require 'D:/www/Rossini/SalamaBack/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$u = \App\Models\User::where('email', 'admin@salama.mg')->first();
$u->tokens()->delete();
$token = $u->createToken('superadmin-test')->plainTextToken;
echo json_encode(['token' => $token, 'id' => $u->id, 'email' => $u->email, 'role' => $u->role]) . "\n";