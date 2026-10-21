<?php
/**
 * QA Complete - verification BDD (execution depuis SalamaBack)
 */
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$models = [
    'Patient'       => 'patients',
    'Consultation'  => 'consultations',
    'Medicine'      => 'medicines',
    'Doctor'        => 'doctors',
    'Staff'         => 'staff',
    'User'          => 'users',
    'Utilisateur'   => 'utilisateurs',
];
echo "===== COLONNES =====" . PHP_EOL;
foreach ($models as $table) {
    if (Schema::hasTable($table)) {
        $cols = Schema::getColumnListing($table);
        echo "[$table] " . implode(',', $cols) . PHP_EOL;
    } else {
        echo "[$table] TABLE_INEXISTANTE" . PHP_EOL;
    }
}
echo "===== COMPTAGES =====" . PHP_EOL;
foreach ($models as $table) {
    try {
        echo "[$table] " . DB::table($table)->count() . PHP_EOL;
    } catch (Throwable $e) {
        echo "[$table] ERREUR: " . $e->getMessage() . PHP_EOL;
    }
}
echo "===== ETABLISSEMENTS =====" . PHP_EOL;
foreach (DB::table('etablissements')->select('id','nom','ville','is_active')->get() as $e) {
    echo "EID={$e->id} NOM={$e->nom} VILLE={$e->ville} ACTIVE=" . ($e->is_active ? 'OUI' : 'NON') . PHP_EOL;
}
echo "===== UTILISATEURS (auth web) =====" . PHP_EOL;
foreach (DB::table('users')->select('id','name','email','role','is_active')->get() as $u) {
    echo "UID={$u->id} NAME={$u->name} EMAIL={$u->email} ROLE={$u->role} ACTIVE=" . ($u->is_active ? 'OUI' : 'NON') . PHP_EOL;
}
echo "===== PERSONNEL (connexion clinique) =====" . PHP_EOL;
foreach (DB::table('personnel')->select('id','nom','prenom','poste','etablissement_id','is_active')->limit(20)->get() as $p) {
    echo "PID={$p->id} NOM={$p->nom} POSTE={$p->poste} ETAB={$p->etablissement_id} ACTIVE=" . ($p->is_active ? 'OUI' : 'NON') . PHP_EOL;
}
echo "===== SOUSCRIPTIONS =====" . PHP_EOL;
foreach (DB::table('subscriptions')->select('id','etablissement_id','status','billing_cycle')->get() as $s) {
    echo "SID={$s->id} ETAB={$s->etablissement_id} STATUS={$s->status} CYCLE={$s->billing_cycle}" . PHP_EOL;
}
echo "===== FIN QA =====" . PHP_EOL;
