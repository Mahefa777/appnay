<?php

/** Diagnostic des montants automatiques (billing_items) après une consultation. */
require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\BillingItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

echo "=== Tables ===\n";
foreach (['billing_items', 'services', 'care_sessions', 'service_etablissement', 'invoices', 'payments'] as $t) {
    printf("%-24s %s\n", $t, Schema::hasTable($t) ? 'OK' : 'ABSENTE');
}

if (!Schema::hasTable('billing_items')) {
    exit;
}

echo "\n=== Colonnes de billing_items ===\n";
echo implode(', ', Schema::getColumnListing('billing_items')) . "\n";

echo "\n=== Contenu ===\n";
printf("billing_items : %d ligne(s)\n", DB::table('billing_items')->count());
printf("services      : %d ligne(s)\n", Schema::hasTable('services') ? DB::table('services')->count() : 0);
printf("care_sessions : %d ligne(s)\n", Schema::hasTable('care_sessions') ? DB::table('care_sessions')->count() : 0);

echo "\n=== Dernières prestations facturables ===\n";
foreach (DB::table('billing_items')->orderByDesc('id')->limit(5)->get() as $b) {
    echo "  #{$b->id} source={$b->source_type}#{$b->source_id} service={$b->service_id} "
        . "qte={$b->quantity} PU={$b->unit_price} total={$b->total_amount} statut={$b->status}\n";
}

echo "\n=== Catalogue : tarifs par établissement ===\n";
foreach (DB::table('services')->whereNull('deleted_at')->selectRaw('etablissement_id, COUNT(*) as n, MIN(price) as minp, MAX(price) as maxp')->groupBy('etablissement_id')->get() as $r) {
    echo "  etab={$r->etablissement_id} : {$r->n} service(s), prix {$r->minp} .. {$r->maxp}\n";
}

echo "\n=== Codes du catalogue ===\n";
foreach (DB::table('services')->whereNull('deleted_at')->orderBy('id')->limit(40)->get() as $s) {
    echo "  {$s->code} | {$s->name} | prix={$s->price} | etab={$s->etablissement_id} | actif={$s->is_active}\n";
}

echo "\n=== billing_items : montant total ===\n";
printf(
    "  %d ligne(s) | total_amount cumulé = %s | lignes à 0 = %d\n",
    DB::table('billing_items')->count(),
    DB::table('billing_items')->sum('total_amount'),
    DB::table('billing_items')->where('total_amount', 0)->count()
);

echo "\n=== Prestations liées aux consultations récentes ===\n";
$consultations = DB::table('consultations')->orderByDesc('id')->limit(5)->pluck('id')->all();
foreach ($consultations as $cid) {
    $nb = DB::table('billing_items')->where('source_type', 'App\Models\Consultation')->where('source_id', $cid)->count();
    $item = DB::table('billing_items')->where('source_type', 'App\Models\Consultation')->where('source_id', $cid)->first();
    printf("  consultation #%d -> %d item(s) %s\n", $cid, $nb, $item ? '(total=' . $item->total_amount . ')' : '');
}

echo "\n=== Catalogue : tarif de CONS-GEN ===\n";
if (Schema::hasTable('services')) {
    foreach (DB::table('services')->limit(10)->get() as $s) {
        $props = json_decode(json_encode($s), true);
        echo '  ' . json_encode($props, JSON_UNESCAPED_UNICODE) . "\n";
    }
    echo "\n  recherche code=CONS-GEN : " . DB::table('services')->where('code', 'CONS-GEN')->count() . "\n";
}

echo "\n=== Journal : échecs d'enregistrement ===\n";
$logs = glob(__DIR__ . '/../storage/logs/*.log');
foreach ($logs as $f) {
    $lignes = @file($f, FILE_IGNORE_NEW_LINES) ?: [];
    foreach (array_slice($lignes, -4000) as $l) {
        if (stripos($l, 'Billing item') !== false || stripos($l, 'billing') !== false && stripos($l, 'fail') !== false) {
            echo '  ' . substr($l, 0, 220) . "\n";
        }
    }
}