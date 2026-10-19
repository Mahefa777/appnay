<?php
/**
 * Vérifier si la table patients a une colonne 'actif' ou 'is_active'
 * Execution: cd SalamaBack && php __qa_patient_cols.php
 */
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "=== TABLE patients ===" . PHP_EOL;
if (Schema::hasTable('patients')) {
    $cols = Schema::getColumnListing('patients');
    echo "Colonnes: " . implode(', ', $cols) . PHP_EOL;

    echo PHP_EOL . "=== Recherche de colonnes d'activation ===" . PHP_EOL;
    foreach ($cols as $col) {
        if (stripos($col, 'actif') !== false || stripos($col, 'active') !== false || stripos($col, 'statut') !== false) {
            $count = DB::table('patients')->where($col, 1)->count();
            echo "[$col] = " . $count . " enregistrements actifs" . PHP_EOL;
        }
    }
}
echo PHP_EOL . "=== Modèle Patient ===" . PHP_EOL;
echo "Le modèle Patient utilise l'attribut 'actif' (booléen)" . PHP_EOL;
echo "Mais la table patients n'a peut-être pas de colonne 'actif'?" . PHP_EOL;
