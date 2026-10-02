<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

foreach ([
    ['consultations', ['tension', 'temperature', 'poids', 'taille', 'spo2', 'fc', 'heure', 'date', 'montant']],
    ['traitements_patients', ['ta', 'poids', 'temperature']],
    ['traitement_signes_vitaux', ['ta', 'poids', 'temperature']],
    ['traitements', ['tension', 'temperature', 'poids']],
    ['analyses_registre', ['montant']],
] as [$table, $cols]) {
    if (!Illuminate\Support\Facades\Schema::hasTable($table)) { echo "-- $table: table absente\n"; continue; }
    echo "== $table ==\n";
    foreach (DB::select("SHOW COLUMNS FROM `$table`") as $c) {
        if (in_array($c->Field, $cols, true)) {
            printf("  %-14s %-22s null=%s def=%s\n", $c->Field, $c->Type, $c->Null, $c->Default === null ? 'NULL' : $c->Default);
        }
    }
}
