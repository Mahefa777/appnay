<?php
/**
 * Colonnes exactes de la table consultations
 */
require __DIR__.'/vendor/autoload.php';
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "===== CONSULTATIONS TABLE SCHEMA =====" . PHP_EOL;
if (Schema::hasTable('consultations')) {
    $cols = Schema::getColumnListing('consultations');
    echo "Colonnes: " . implode(', ', $cols) . PHP_EOL;
}
echo PHP_EOL . "===== SOUS-TABLE STUB (patient_id? medecin_id? prescriptions?) =====" . PHP_EOL;
// Voir si des sous-requêtes sont utilisées
echo "Table existante: consultations" . PHP_EOL;
echo "Fichier migration consultatif:" . PHP_EOL;
foreach (glob(__DIR__.'/database/migrations/*.php') as $m) {
    $content = file_get_contents($m);
    if (strpos($content, 'consultations') !== false && (strpos($content, 'medecin_id') !== false || strpos($content, 'prescriptions') !== false || strpos($content, 'add_' === substr($m, -20, 4) ? '' : '') !== false)) {
        echo "  " . basename($m) . PHP_EOL;
    }
}
