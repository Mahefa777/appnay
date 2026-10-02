<?php
/**
 * QA — Provisionnement d'un environnement de test isolé (NON destructif).
 * Crée l'établissement "AUDIT QA" + un compte admin + un abonnement Premium actif.
 * Aucune donnée existante n'est modifiée.
 */
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

$email = 'audit.qa@salama.mg';
$exists = DB::table('etablissements')->where('email', $email)->first();
if ($exists) {
    echo 'Etablissement de test déjà présent: #' . $exists->id . PHP_EOL;
    $etab = $exists;
} else {
    $id = DB::table('etablissements')->insertGetId([
        'nom' => 'AUDIT QA',
        'email' => $email,
        'password' => bcrypt('audit1234'),
        'telephone' => '0340000000',
        'adresse' => 'Test',
        'ville' => 'Antananarivo',
        'is_active' => 1,
        'premier_acces' => 0,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    $etab = DB::table('etablissements')->where('id', $id)->first();
    echo 'Etablissement créé: #' . $id . PHP_EOL;
}

// Abonnement Premium actif
$plan = DB::table('subscription_plans')->orderByDesc('id')->first();
echo 'Plan utilisé: #' . $plan->id . ' / ' . ($plan->name ?? '?') . PHP_EOL;

$sub = DB::table('subscriptions')->where('etablissement_id', $etab->id)->first();
if (!$sub) {
    $subId = DB::table('subscriptions')->insertGetId([
        'etablissement_id' => $etab->id,
        'subscription_plan_id' => $plan->id,
        'status' => 'active',
        'starts_at' => now(),
        'ends_at' => now()->addYear(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    DB::table('etablissements')->where('id', $etab->id)->update(['current_subscription_id' => $subId]);
    echo 'Abonnement créé: #' . $subId . PHP_EOL;
} else {
    DB::table('subscriptions')->where('id', $sub->id)->update([
        'status' => 'active',
        'ends_at' => now()->addYear(),
        'updated_at' => now(),
    ]);
    DB::table('etablissements')->where('id', $etab->id)->update(['current_subscription_id' => $sub->id]);
    echo 'Abonnement mis à jour: #' . $sub->id . PHP_EOL;
}

// Personnel admin + médecin connus
$staff = [
    ['nom' => 'QA', 'prenom' => 'Admin', 'poste' => 'admin', 'password' => 'audit1234', 'email' => 'qa.admin@salama.mg'],
    ['nom' => 'QA', 'prenom' => 'Medecin', 'poste' => 'medecin', 'password' => 'audit1234', 'email' => null],
    ['nom' => 'QA', 'prenom' => 'Infirmiere', 'poste' => 'infirmiere', 'password' => 'audit1234', 'email' => null],
    ['nom' => 'QA', 'prenom' => 'Pharmacien', 'poste' => 'pharmacien', 'password' => 'audit1234', 'email' => null],
];
foreach ($staff as $s) {
    $found = DB::table('personnel')
        ->where('etablissement_id', $etab->id)
        ->where('nom', $s['nom'])->where('prenom', $s['prenom'])
        ->first();
    if ($found) {
        echo 'Personnel existant: #' . $found->id . ' ' . $s['prenom'] . ' ' . $s['nom'] . PHP_EOL;
        continue;
    }
    $pid = DB::table('personnel')->insertGetId([
        'etablissement_id' => $etab->id,
        'nom' => strtoupper($s['nom']),
        'prenom' => ucfirst(strtolower($s['prenom'])),
        'email' => $s['email'],
        'poste' => $s['poste'],
        'password' => bcrypt($s['password']),
        'is_active' => 1,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
    echo 'Personnel créé: #' . $pid . ' ' . $s['prenom'] . ' ' . $s['nom'] . ' (' . $s['poste'] . ')' . PHP_EOL;
}

echo PHP_EOL . 'ETABLISSEMENT_ID=' . $etab->id . PHP_EOL;
echo 'LOGIN_ETAB=' . $email . ' / audit1234' . PHP_EOL;
echo 'LOGIN_PERSONNEL=Admin QA / audit1234' . PHP_EOL;

echo PHP_EOL . '--- MODULES DU PLAN ---' . PHP_EOL;
foreach (DB::table('module_accesses')->where('subscription_plan_id', $plan->id)->get() as $m) {
    echo ($m->module_key ?? $m->module ?? '?') . ' enabled=' . (int) ($m->is_enabled ?? $m->enabled ?? 0) . PHP_EOL;
}
