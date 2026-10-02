<?php
/**
 * Script d'audit (lecture seule) — état de la base de données.
 * Usage : php artisan tinker --execute="require '_dev/audit_db_state.php';"
 * Ou :   php _dev/audit_db_state.php  (nécessite bootstrap)
 */
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$tables = [
    'etablissements', 'personnel', 'patients', 'users', 'utilisateurs',
    'consultations', 'rdvs', 'medicines', 'pharmacies', 'registre_pf',
    'registre_cpn_echo', 'traitements', 'traitements_patients', 'analyses_registre',
    'subscriptions', 'subscription_plans', 'materiel', 'waiting_queues',
    'care_sessions', 'invoices', 'payments', 'medical_documents',
];

foreach ($tables as $t) {
    try {
        $c = Illuminate\Support\Facades\DB::table($t)->count();
        echo str_pad($t, 25) . ' : ' . $c . PHP_EOL;
    } catch (\Throwable $e) {
        echo str_pad($t, 25) . ' : ERREUR -> ' . $e->getMessage() . PHP_EOL;
    }
}

echo PHP_EOL . '--- ETABLISSEMENTS ---' . PHP_EOL;
foreach (Illuminate\Support\Facades\DB::table('etablissements')->get() as $e) {
    echo "#{$e->id} | {$e->nom} | {$e->email} | actif=" . (int) $e->is_active
        . ' | sub=' . ($e->current_subscription_id ?? 'null') . PHP_EOL;
}

echo PHP_EOL . '--- PERSONNEL (poste / etab) ---' . PHP_EOL;
foreach (Illuminate\Support\Facades\DB::table('personnel')->get() as $p) {
    echo "#{$p->id} | {$p->prenom} {$p->nom} | poste={$p->poste} | etab={$p->etablissement_id} "
        . '| actif=' . (int) $p->is_active . ' | email=' . ($p->email ?? '-')
        . ' | token=' . (empty($p->api_token) ? 'non' : 'oui') . PHP_EOL;
}

echo PHP_EOL . '--- PLANS ---' . PHP_EOL;
foreach (Illuminate\Support\Facades\DB::table('subscription_plans')->get() as $p) {
    echo "#{$p->id} | " . ($p->name ?? $p->code ?? '?') . ' | ' . ($p->display_name ?? '') . PHP_EOL;
}
