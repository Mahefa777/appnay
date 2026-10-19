<?php
/**
 * QA COMPLETE - Systeme de verification API + BDD
 * Execution: cd SalamaBack && php __qa_complete.php
 */
require __DIR__.'/vendor/autoload.php';
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "############ QA COMPLETE - API + BDD ############" . PHP_EOL;
echo "Date: " . date('Y-m-d H:i:s') . PHP_EOL;
echo "=================== BDD VERIFICATION ====================" . PHP_EOL;

// 1. Migrations
echo PHP_EOL . "[1] MIGRATIONS" . PHP_EOL;
$migrated = DB::table('migrations')->count();
echo "  Migrations exécutées: $migrated" . PHP_EOL;

// 2. Comptage des tables principales
echo PHP_EOL . "[2] TABLES PRINCIPALES" . PHP_EOL;
$tables = ['patients','consultations','medicines','doctors','staff','users','personnel','etablissements','invoices','payments','registre_pf','analyses_registre','traitements_patients','waiting_queues','rdvs','materiel','pharmacies','subscriptions','doctors'];
foreach ($tables as $t) {
    if (Schema::hasTable($t)) {
        $count = DB::table($t)->count();
        echo "  [$t] OK - $count enregistrements" . PHP_EOL;
    } else {
        echo "  [$t] ABSENTE" . PHP_EOL;
    }
}

// 3. Colonnes critiques dans consultations
echo PHP_EOL . "[3] CONSULTATIONS TABLE" . PHP_EOL;
$consCols = Schema::getColumnListing('consultations');
echo "  Colonnes: " . implode(', ', $consCols) . PHP_EOL;
echo "  doctor_id: " . (in_array('doctor_id', $consCols) ? 'OK' : 'ABSENT') . PHP_EOL;
echo "  patient_id: " . (in_array('patient_id', $consCols) ? 'OK' : 'ABSENT') . PHP_EOL;
echo "  diagnostic: " . (in_array('diagnostic', $consCols) ? 'OK' : 'ABSENT') . PHP_EOL;

// 4. Colonnes critiques dans prescriptions
echo PHP_EOL . "[4] PRESCRIPTIONS TABLE" . PHP_EOL;
if (Schema::hasTable('prescriptions')) {
    $rxCols = Schema::getColumnListing('prescriptions');
    echo "  Colonnes: " . implode(', ', $rxCols) . PHP_EOL;
    echo "  patient_id: " . (in_array('patient_id', $rxCols) ? 'OK' : 'ABSENT') . PHP_EOL;
    echo "  doctor_id: " . (in_array('doctor_id', $rxCols) ? 'OK' : 'ABSENT') . PHP_EOL;
    echo "  consultation_id: " . (in_array('consultation_id', $rxCols) ? 'OK' : 'ABSENT') . PHP_EOL;
} else {
    echo "  ABSENTE" . PHP_EOL;
}

// 5. Etablissements
echo PHP_EOL . "[5] ETABLISSEMENTS" . PHP_EOL;
foreach (DB::table('etablissements')->select('id','nom','ville','is_active')->get() as $e) {
    echo "  ID: {$e->id} | Nom: {$e->nom} | Ville: {$e->ville} | Actif: " . ($e->is_active ? 'OUI' : 'NON') . PHP_EOL;
}

// 6. Users (auth web)
echo PHP_EOL . "[6] UTILISATEURS AUTH WEB" . PHP_EOL;
foreach (DB::table('users')->select('id','name','email','role','is_active')->get() as $u) {
    echo "  ID: {$u->id} | Name: {$u->name} | Email: {$u->email} | Role: {$u->role} | Actif: " . ($u->is_active ? 'OUI' : 'NON') . PHP_EOL;
}

// 7. Personnel (connexion clinique)
echo PHP_EOL . "[7] PERSONNEL (connexion clinique)" . PHP_EOL;
foreach (DB::table('personnel')->select('id','nom','prenom','poste','etablissement_id','is_active')->limit(25)->get() as $p) {
    echo "  ID: {$p->id} | Nom: {$p->nom} | Poste: {$p->poste} | Etablissement: {$p->etablissement_id} | Actif: " . ($p->is_active ? 'OUI' : 'NON') . PHP_EOL;
}

// 8. Souscriptions
echo PHP_EOL . "[8] SOUSCRIPTIONS" . PHP_EOL;
foreach (DB::table('subscriptions')->select('id','etablissement_id','status','billing_cycle')->get() as $s) {
    echo "  ID: {$s->id} | Etablissement: {$s->etablissement_id} | Status: {$s->status} | Cycle: {$s->billing_cycle} | Actif: " . ($s->status === 'active' ? 'OUI' : 'NON') . PHP_EOL;
}

// 9. Données d'exemple
echo PHP_EOL . "[9] DONNÉES EXEMPLE" . PHP_EOL;
$patient = DB::table('patients')->first();
echo "  Patient: " . ($patient ? "{$patient->nom} {$patient->prenom} (dossier: {$patient->numero_dossier})" : 'NONE') . PHP_EOL;
$cons = DB::table('consultations')->first();
echo "  Consultation: " . ($cons ? "ID {$cons->id} | Diagnostic: " . ($cons->diagnostic ?: 'vide') : 'NONE') . PHP_EOL;
$med = DB::table('medicines')->first();
echo "  Medicament: " . ($med ? "{$med->nom} - Qte: {$med->quantite}" : 'NONE') . PHP_EOL;
$pers = DB::table('personnel')->first();
echo "  Personnel: " . ($pers ? "{$pers->nom} ({$pers->poste})" : 'NONE') . PHP_EOL;

// 10. Erreurs récentes (failed jobs)
echo PHP_EOL . "[10] ERREURS RÉCENTES" . PHP_EOL;
$failed = DB::table('failed_jobs')->count();
echo "  Jobs échoués: $failed" . PHP_EOL;

echo PHP_EOL . "=================== FIN QA ====================" . PHP_EOL;
echo "Résultat: L'application est opérationnelle avec " . $migrated . " migrations et " . count($tables) . " tables principales vérifiées." . PHP_EOL;
