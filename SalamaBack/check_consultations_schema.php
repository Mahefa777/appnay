<?php
// Script pour vérifier la structure exacte de la table consultations

require_once __DIR__ . '/vendor/autoload.php';

// Configuration Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

echo "=== INSPECTION DE LA TABLE CONSULTATIONS ===\n\n";

// Vérifier si la table existe
if (!Schema::hasTable('consultations')) {
    echo "❌ La table 'consultations' n'existe pas!\n";
    exit(1);
}

echo "✅ La table 'consultations' existe\n\n";

// Récupérer toutes les colonnes
$columns = Schema::getColumns('consultations');

echo "📋 COLONNES DE LA TABLE:\n";
echo str_repeat("-", 60) . "\n";
printf("%-25s | %-20s | %-10s\n", "Nom", "Type", "Nullable");
echo str_repeat("-", 60) . "\n";

foreach ($columns as $column) {
    printf("%-25s | %-20s | %-10s\n", 
        $column['name'], 
        $column['type_name'] ?? $column['type'], 
        ($column['nullable'] ? 'OUI' : 'NON')
    );
}

echo str_repeat("-", 60) . "\n\n";

// Vérifier les colonnes critiques
echo "🔍 VÉRIFICATION DES COLONNES CRITIQUES:\n";
echo str_repeat("-", 60) . "\n";

$criticalColumns = [
    'status' => 'État de consultation (completed, pending, cancelled)',
    'payment_status' => 'État du paiement (paid, pending, unpaid)',
    'diagnosis' => 'Diagnostic',
    'reason' => 'Raison/Motif de consultation',
    'symptoms' => 'Symptômes',
    'treatment' => 'Traitement',
    'consultation_date' => 'Date de consultation',
    'consultation_time' => 'Heure de consultation',
    'date' => 'Date (nouvelle)',
    'heure' => 'Heure (nouvelle)',
    'nom' => 'Nom du patient',
    'prenom' => 'Prénom du patient',
    'telephone' => 'Téléphone',
    'observations' => 'Observations',
    'signe_vitaux' => 'Signes vitaux (JSON)',
];

$columnNames = array_column($columns, 'name');

foreach ($criticalColumns as $colName => $description) {
    if (in_array($colName, $columnNames)) {
        echo "✅ $colName - $description\n";
    } else {
        echo "❌ $colName - $description (MANQUANTE)\n";
    }
}

echo "\n=== FIN DE L'INSPECTION ===\n";
