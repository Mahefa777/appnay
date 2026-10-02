<?php

/** Vérifie la chaîne « montants automatiques » : tarifs par établissement, acte
 *  facturable créé pour une consultation, absence d'acte pour un traitement. */
require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Consultation;
use App\Models\Patient;
use App\Models\TraitementPatient;
use App\Services\BillableItemService;
use App\Services\BillingCatalogService;
use App\Services\CareSessionService;
use Illuminate\Support\Facades\DB;

$catalog = app(BillingCatalogService::class);
$billable = app(BillableItemService::class);
$sessions = app(CareSessionService::class);

echo "=== 1. Tarifs par établissement (CONS-GEN) ===\n";
foreach (DB::table('etablissements')->pluck('nom', 'id') as $id => $nom) {
    $service = $catalog->findService('CONS-GEN', $id);
    printf(
        "  etab#%-2s %-22s service=%s prix=%s\n",
        $id,
        $nom,
        $service ? '#' . $service->id : 'ABSENT',
        $service ? $service->price : '—'
    );
}

echo "\n=== 2. Prestations facturables par type de source ===\n";
foreach (DB::table('billing_items')->selectRaw('source_type, COUNT(*) as n, SUM(total_amount) as total')->groupBy('source_type')->get() as $r) {
    printf("  %-45s %3d ligne(s) total=%s\n", $r->source_type, $r->n, $r->total);
}
$traitements = DB::table('billing_items')->where('source_type', 'App\Models\TraitementPatient')->count();
printf("  actes pour les TraitementPatient : %d\n", $traitements);
printf("  dossiers de traitement en base   : %d\n", DB::table('traitements_patients')->count());

echo "\n=== 3. Chaîne complète sur l'établissement #1 ===\n";
$patient = Patient::where('etablissement_id', 1)->first();
if (!$patient) {
    echo "  aucun patient en base pour l'établissement #1\n";
    exit(1);
}

$session = $sessions->getOrCreateActiveSession($patient->id, null, 1);
$consultation = Consultation::create([
    'patient_id' => $patient->id,
    'etablissement_id' => 1,
    'date' => now()->toDateString(),
    'heure' => now()->format('H:i:s'),
    'nom' => $patient->nom,
    'prenom' => $patient->prenom,
    'age' => $patient->age,
    'sexe' => $patient->sexe,
    'type_consultation' => 'consultation_generale',
    'statut' => 'consultation_generale',
    'session_id' => $session->id,
]);

$item = $billable->registerAct($session, $consultation, 'Consultation générale', 'CONS-GEN', 1, null, null, null);
printf(
    "  consultation #%d -> billing_item #%d service=%s PU=%s total=%s statut=%s\n",
    $consultation->id,
    $item->id,
    $item->service_id,
    $item->unit_price,
    $item->total_amount,
    $item->status
);

$item->delete();
$consultation->delete();

echo "  (lignes de test supprimées)\n";

echo "\n=== 4. services : nullabilité et index ===\n";
foreach (DB::select('SHOW COLUMNS FROM services') as $c) {
    echo "  {$c->Field} | {$c->Type} | null={$c->Null} | def=" . (is_null($c->Default) ? 'NULL' : $c->Default) . "\n";
}
echo "  index : " . json_encode(DB::select('SHOW INDEX FROM services')) . "\n";

echo "\n=== 5. Examens : schémas réels ===\n";
foreach (['analyses_registre_examen', 'analyses_registre'] as $table) {
    echo "--- $table\n";
    try {
        foreach (DB::select("SHOW COLUMNS FROM $table") as $c) {
            echo "  {$c->Field} {$c->Type}\n";
        }
    } catch (\Throwable $e) {
        echo '  ERREUR : ' . $e->getMessage() . "\n";
    }
}

echo "\n=== 5. Exemples d'examens ===\n";
if (Schema::hasTable('analyses_registre_examen')) {
    foreach (DB::table('analyses_registre_examen')->orderByDesc('id')->limit(4)->get() as $e) {
        echo '  ' . json_encode($e, JSON_UNESCAPED_UNICODE) . "\n";
    }
}

echo "\n=== 7. Catalogue : couverture par établissement ===\n";
foreach (DB::table('services')->selectRaw('etablissement_id, COUNT(*) as n')->groupBy('etablissement_id')->get() as $r) {
    $etab = is_null($r->etablissement_id) ? 'REF' : $r->etablissement_id;
    echo "  etab={$etab} -> {$r->n} tarif(s)\n";
}
foreach (['SOIN-JOUR', 'SOIN-TRAIT'] as $code) {
    $ids = DB::table('services')->where('code', $code)->pluck('etablissement_id')->map(fn ($v) => is_null($v) ? 'REF' : $v)->all();
    echo "  {$code} : " . (empty($ids) ? 'AUCUN' : implode(',', $ids)) . "\n";
}

echo "\n=== 9. Actes de traitement en base (lecture directe, hors portée) ===\n";
$actes = DB::table('billing_items')->where('source_type', 'App\Models\TraitementPatient')->orderByDesc('id')->limit(5)->get();
if ($actes->isEmpty()) {
    echo "  aucun\n";
}
foreach ($actes as $a) {
    printf("  #%d etab=%s src=%d label=%s total=%s\n", $a->id, $a->etablissement_id, $a->source_id, $a->label, $a->total_amount);
}

echo "\n=== 10. Sessions récentes ===\n";
foreach (DB::table('care_sessions')->orderByDesc('id')->limit(5)->get() as $s) {
    echo "  #{$s->id} etab={$s->etablissement_id} patient={$s->patient_id} statut={$s->status}\n";
}

echo "\n=== 10b. Derniers dossiers de traitement et leur patient ===\n";
foreach (DB::table('traitements_patients')->orderByDesc('id')->limit(4)->get() as $d) {
    $p = DB::table('patients')->where('id', $d->patient_id)->first();
    printf(
        "  dossier#%s etab=%s patient_id=%s (patient: etab=%s)\n",
        $d->id,
        $d->etablissement_id,
        $d->patient_id,
        $p->etablissement_id ?? '?'
    );
}

echo "\n=== 10c. Personnel QA ===\n";
foreach (DB::table('personnel')->where('id', 23)->get() as $p) {
    echo "  personnel#{$p->id} etab={$p->etablissement_id} actif={$p->is_active}\n";
}

echo "\n=== 11. Facturation : ce qui est repris dans les factures ===\n";
printf("  invoices : %d | invoice_items : %d\n", DB::table('invoices')->count(), DB::table('invoice_items')->count());
printf("  billing_items pending : %d\n", DB::table('billing_items')->where('status', 'pending')->count());