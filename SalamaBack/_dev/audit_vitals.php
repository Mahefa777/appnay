<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

$tables = ['patients', 'consultations', 'traitements_patients', 'traitement_signes_vitaux', 'analyses_registre', 'waiting_queue'];
$cols = ['tension', 'ta', 'poids', 'taille', 'temperature', 'spo2', 'fc', 'glycemie', 'age'];

foreach ($tables as $t) {
    echo "== $t ==\n";
    foreach ($cols as $c) {
        $r = DB::select(
            'select COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE, COLUMN_DEFAULT '
            . 'from information_schema.COLUMNS where TABLE_SCHEMA = database() and TABLE_NAME = ? and COLUMN_NAME = ?',
            [$t, $c]
        );
        if ($r) {
            $row = $r[0];
            printf("  %-14s %-10s len=%-6s null=%s def=%s\n", $c, $row->DATA_TYPE, $row->CHARACTER_MAXIMUM_LENGTH ?? '-', $row->IS_NULLABLE, var_export($row->COLUMN_DEFAULT, true));
        }
    }
}
