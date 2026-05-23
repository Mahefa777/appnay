<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== VÉRIFICATION DE VOTRE BASE DE DONNÉES ===\n\n";

echo "Base de données: " . DB::connection()->getDatabaseName() . "\n";
echo "Connection: " . DB::connection()->getDriverName() . "\n\n";

echo "Tables disponibles:\n";
$tables = DB::select("SHOW TABLES");
$tableName = 'Tables_in_' . DB::connection()->getDatabaseName();
foreach ($tables as $table) {
    echo "- " . $table->$tableName . "\n";
}

echo "\nColonnes dans consultations:\n";
$columns = DB::select("SHOW COLUMNS FROM consultations");
foreach ($columns as $column) {
    echo "- " . $column->Field . " (" . $column->Type . ")\n";
}

echo "\nChamps médicaux:\n";
$medicalFields = ['glycemie', 'tdr', 'traitement_recu', 'antecedents_medicaux'];
foreach ($medicalFields as $field) {
    $exists = DB::getSchemaBuilder()->hasColumn('consultations', $field);
    echo "- " . $field . ": " . ($exists ? "✅ EXISTE" : "❌ MANQUE") . "\n";
}
