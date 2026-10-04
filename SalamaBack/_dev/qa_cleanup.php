<?php
use Illuminate\Support\Facades\DB;
require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Supprime uniquement les patients QA crees par les tests (etab 9, noms de test)
echo "=== ETAT ACTUEL etab 9 ===\n";
echo "patients (non supprimes): " . DB::table('patients')->where('etablissement_id', 9)->whereNull('deleted_at')->count() . PHP_EOL;
echo "patients (tous, soft-deletes inclus): " . DB::table('patients')->where('etablissement_id', 9)->count() . PHP_EOL;

echo "\n=== AUTRES etablissements (doivent rester intacts) ===\n";
foreach (DB::table('etablissements')->where('id', '!=', 9)->get() as $e) {
    echo "  etab {$e->id} ({$e->nom}) : " . DB::table('patients')->where('etablissement_id', $e->id)->count() . " patients\n";
}

echo "\n=== Perimetre exact de la suppression (patients etab 9 nom prefixe QA*) ===\n";
$supprimes = DB::table('patients')->where('etablissement_id', 9)->where(function ($q) {
    $q->where('nom', 'like', 'QA%')->orWhere('nom', 'like', 'QATEST%')
      ->orWhereIn('nom', ['张三', 'RAKOTO', "O'Brien", '😀Test', 'A    B', 'X', 'Y'])
      ->orWhere('nom', 'like', '%DROP TABLE%');
})->count();
echo "patients QA restants correspondant au motif de suppression : $supprimes\n";

echo "\n=== Consultations orphelines : a quel etablissement ? ===\n";
foreach (DB::table('consultations')->whereNotNull('patient_id')
    ->whereNotIn('patient_id', DB::table('patients')->select('id'))
    ->select('etablissement_id', DB::raw('COUNT(*) as n'))
    ->groupBy('etablissement_id')->get() as $r) {
    echo "  etab " . ($r->etablissement_id ?? 'NULL') . " : " . $r->n . " consultation(s)\n";
}

echo "=== Nettoyage services de test QA ===\n";
$svc = DB::table('services')->where('code', 'like', 'QA-%')
    ->orWhere('code', 'like', 'DOUBLON-TEST%')->pluck('id');
echo "a supprimer: " . $svc->count() . "\n";
foreach ($svc as $id) { DB::table('services')->where('id', $id)->delete(); }
echo "supprimes: " . $svc->count() . "\n";

echo "\n=== Nettoyage patients de test (etab 9) ===\n";
$ids = DB::table('patients')->where('etablissement_id', 9)
    ->where(function ($q) {
        $q->where('nom', 'like', 'QATEST%')->orWhere('nom', 'like', 'RDVTEST%')
          ->orWhere('nom', 'like', 'QACONC%')->orWhere('nom', 'like', 'QAUI%')
          ->orWhere('nom', 'like', 'QAMED%')->orWhere('nom', 'like', 'QAINF%');
    })->pluck('id');
echo "patients de test: " . $ids->count() . "\n";
foreach ($ids as $id) {
    DB::table('consultations')->where('patient_id', $id)->delete();
    DB::table('rdvs')->where('id_patient', $id)->delete();
    DB::table('patients')->where('id', $id)->delete();
}

echo "\n=== Nettoyage RDV de test ===\n";
$rdv = DB::table('rdvs')->where('motif', 'like', '%Controle QA%')
    ->orWhere('motif', 'like', '%Controle RDV%')->pluck('id');
foreach ($rdv as $id) { DB::table('rdvs')->where('id', $id)->delete(); }
echo "rdv supprimes: " . $rdv->count() . "\n";

echo "\n=== Consultations orphelines ===\n";
$o = DB::table('consultations')->whereNotNull('patient_id')
    ->whereNotIn('patient_id', DB::table('patients')->select('id'))
    ->where('etablissement_id', 9)->pluck('id');
foreach ($o as $id) { DB::table('consultations')->where('id', $id)->delete(); }
echo "orphelines supprimees: " . $o->count() . "\n";

echo "\n=== ETAT FINAL ===\n";
foreach (['etablissements','personnel','patients','consultations','rdvs','services','invoices'] as $t) {
    echo "  $t = " . DB::table($t)->count() . "\n";
}
echo "\nAUTRES ETABLISSEMENTS (controle) :\n";
foreach (DB::table('etablissements')->where('id', '!=', 9)->get() as $e) {
    echo "  etab {$e->id} ({$e->nom}) : " . DB::table('patients')->where('etablissement_id', $e->id)->count() . " patients\n";
}

echo "\n=== Nettoyage : patients et RDV de test (etab 9) ===\n";
$ids = DB::table('patients')->where('etablissement_id', 9)
    ->where(function ($q) {
        $q->where('nom', 'like', 'QATEST%')->orWhere('nom', 'like', 'RDVTEST%');
    })->pluck('id');
echo "patients de test: " . $ids->count() . "\n";
foreach ($ids as $id) {
    DB::table('consultations')->where('patient_id', $id)->delete();
    DB::table('rdvs')->where('id_patient', $id)->delete();
    DB::table('patients')->where('id', $id)->delete();
}
echo "supprimes\n";

echo "\n=== Consultations orphelines residuelles ===\n";
$o = DB::table('consultations')->whereNotNull('patient_id')
    ->whereNotIn('patient_id', DB::table('patients')->select('id'))
    ->where('etablissement_id', 9)->pluck('id');
echo "a supprimer: " . $o->count() . "\n";
foreach ($o as $id) { DB::table('consultations')->where('id', $id)->delete(); }

echo "\n=== ETAT FINAL ===\n";
foreach (['etablissements','personnel','patients','consultations','rdvs','invoices'] as $t) {
    echo "  $t = " . DB::table($t)->count() . "\n";
}