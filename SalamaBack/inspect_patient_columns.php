<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$tables = [
    'analyses', 'analyses_registre', 'traitements', 'traitements_patients',
    'prescriptions', 'consultations', 'admissions', 'vaccinations', 'registre_pf',
    'registre_cpn_echo', 'laboratory_tests', 'vital_signs', 'diagnoses',
    'payments', 'invoices', 'patient_insurances', 'appointments', 'waiting_queues',
];

foreach ($tables as $table) {
    if (!Schema::hasTable($table)) {
        echo str_pad($table, 24), " : ABSENTE", PHP_EOL;
        continue;
    }

    $cols = Schema::getColumnListing($table);
    $patientCols = array_values(array_filter($cols, function ($c) {
        return str_contains($c, 'patient');
    }));

    $fkInfo = DB::select(
        'SELECT COLUMN_NAME, REFERENCED_TABLE_NAME
         FROM information_schema.KEY_COLUMN_USAGE
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND REFERENCED_TABLE_NAME IS NOT NULL
         ORDER BY COLUMN_NAME',
        [$table]
    );

    echo str_pad($table, 24), ' : ', ($patientCols ? implode(', ', $patientCols) : '(aucune colonne patient)'), PHP_EOL;

    foreach ($fkInfo as $fk) {
        if (str_contains($fk->COLUMN_NAME, 'patient')) {
            echo str_repeat(' ', 26), "FK {$fk->COLUMN_NAME} -> {$fk->REFERENCED_TABLE_NAME}", PHP_EOL;
        }
    }
}
