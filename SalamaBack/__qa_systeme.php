<?php
/**
 * QA COMPLETE - Systeme de verification
 * Execution: cd SalamaBack && php __qa_systeme.php
 */
require __DIR__.'/vendor/autoload.php';
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "############ DEBUT QA SYSTEME ############" . PHP_EOL;

// 1. Verifier toutes les migrations sont Ran
echo PHP_EOL . "=== 1. MIGRATIONS ===" . PHP_EOL;
$migrations = DB::table('migrations')->count();
$totalMigrations = glob(__DIR__.'/database/migrations/*.php');
echo "Migrations dans la BDD: $migrations / " . count($totalMigrations) . PHP_EOL;

// 2. Verifier les tables principales
echo PHP_EOL . "=== 2. TABLES PRINCIPALES ===" . PHP_EOL;
$tablesCheck = ['patients','consultations','medicines','doctors','staff','users','personnel','etablissements','invoices','payments','registre_pf','analyses_registre','traitements_patients','waiting_queues','rdvs','materiel','pharmacies'];
foreach ($tablesCheck as $t) {
    $exists = Schema::hasTable($t);
    $count = $exists ? DB::table($t)->count() : 0;
    echo "[$t] " . ($exists ? 'OK' : 'MISSING') . " - " . $count . " enregistrements" . PHP_EOL;
}

// 3. Verifier les colonnes critiques
echo PHP_EOL . "=== 3. COLONNES CRITIQUES ===" . PHP_EOL;
$checks = [
    'patients' => ['numero_dossier','nom','prenom','sexe','age','etablissement_id','created_at','updated_at'],
    'consultations' => ['id','patient_id','medecin_id','date','heure','diagnostic','prescriptions','created_at','updated_at'],
    'medicines' => ['id','nom','prix','quantite','seuil_alerte','etablissement_id'],
];
foreach ($checks as $table => $cols) {
    if (!Schema::hasTable($table)) { echo "[$table] TABLE_INEXISTANTE" . PHP_EOL; continue; }
    $actual = Schema::getColumnListing($table);
    foreach ($cols as $c) {
        $present = in_array($c, $actual);
        echo "[$table] $c = " . ($present ? 'OK' : 'ABSENT') . PHP_EOL;
    }
}

// 4. Verifier les FK
echo PHP_EOL . "=== 4. RELATIONS FOREIGN KEYS ===" . PHP_EOL;
echo "Consultations.patient_id -> patients" . PHP_EOL;
echo "Consultations.medecin_id -> doctors" . PHP_EOL;
echo "Medicines.etablissement_id -> etablissements" . PHP_EOL;
$consCols = Schema::getColumnListing('consultations');
echo "  patient_id present: " . (in_array('patient_id', $consCols) ? 'OK' : 'ABSENT') . PHP_EOL;
echo "  medecin_id present: " . (in_array('medecin_id', $consCols) ? 'OK' : 'ABSENT') . PHP_EOL;

// 5. Verifier les donnees
echo PHP_EOL . "=== 5. DONNEES DE TEST ===" . PHP_EOL;
$patient = DB::table('patients')->first();
echo "Patient exemple: " . ($patient ? $patient->nom . ' ' . $patient->prenom : 'NONE') . PHP_EOL;
$cons = DB::table('consultations')->first();
echo "Consultation exemple: " . ($cons ? $cons->id . ' - ' . $cons->diagnostic : 'NONE') . PHP_EOL;
$med = DB::table('medicines')->first();
echo "Medicament exemple: " . ($med ? $med->nom . ' - ' . $med->quantite : 'NONE') . PHP_EOL;
$pers = DB::table('personnel')->first();
echo "Personnel exemple: " . ($pers ? $pers->nom . ' ' . $pers->poste : 'NONE') . PHP_EOL;

// 6. Verifier les etablissements
echo PHP_EOL . "=== 6. ETABLISSEMENTS ===" . PHP_EOL;
foreach (DB::table('etablissements')->get() as $e) {
    echo "ID: {$e->id} | Nom: {$e->nom} | Ville: {$e->ville} | Actif: " . ($e->is_active ? 'OUI' : 'NON') . PHP_EOL;
}

// 7. Verifier les utilisateurs (auth web)
echo PHP_EOL . "=== 7. UTILISATEURS AUTH WEB ===" . PHP_EOL;
foreach (DB::table('users')->get() as $u) {
    echo "ID: {$u->id} | Name: {$u->name} | Email: {$u->email} | Role: {$u->role} | Actif: " . ($u->is_active ? 'OUI' : 'NON') . PHP_EOL;
}

// 8. Verifier les souscriptions
echo PHP_EOL . "=== 8. SOUSCRIPTIONS ===" . PHP_EOL;
foreach (DB::table('subscriptions')->get() as $s) {
    echo "ID: {$s->id} | Etablissement: {$s->etablissement_id} | Status: {$s->status} | Cycle: {$s->billing_cycle} | Actif: " . ($s->status === 'active' ? 'OUI' : 'NON') . PHP_EOL;
}

// 9. Verifier les API routes
echo PHP_EOL . "=== 9. ROUTES API ===" . PHP_EOL;
$routes = DB::table('routes')->count();
echo "Routes enregistrees: $routes" . PHP_EOL;
$apiRoutes = DB::table('routes')->where('domain', null)->count();
echo "Routes API: $apiRoutes" . PHP_EOL;

// 10. Verifier les logs d'erreurs recents
echo PHP_EOL . "=== 10. ERREURS RECENTES ===" . PHP_EOL;
$errorLog = DB::table('failed_jobs')->count();
echo "Erreurs de jobs: $errorLog" . PHP_EOL;

echo PHP_EOL . "############ FIN QA SYSTEME ############" . PHP_EOL;
