<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Vérification de la structure de la table consultations ===\n\n";

try {
    // Récupérer tous les colonnes de la table consultations
    $columns = \Illuminate\Support\Facades\Schema::getColumnListing('consultations');
    
    echo "Colonnes actuelles :\n";
    foreach ($columns as $column) {
        $columnType = \Illuminate\Support\Facades\Schema::getColumnType('consultations', $column);
        echo "- $column ($columnType)\n";
    }
    
    echo "\n=== Vérification des champs ajoutés ===\n";
    
    $requiredFields = ['glycemie', 'tdr', 'antecedent', 'traitement_recu'];
    
    foreach ($requiredFields as $field) {
        if (in_array($field, $columns)) {
            echo "✅ $field : existe\n";
        } else {
            echo "❌ $field : MANQUE\n";
        }
    }
    
    echo "\n=== Test d'insertion avec les nouveaux champs ===\n";
    
    // Créer une consultation test avec les nouveaux champs
    $testData = [
        'date' => now(),
        'heure' => now()->format('H:i'),
        'motif' => 'consultation_generale',
        'glycemie' => '1.2 g/L',
        'tdr' => 'positif',
        'antecedent' => 'Diabète type 2, hypertension',
        'traitement_recu' => 'Metformine 500mg 2x/jour',
        'doctor_id' => 1,
        'statut_paiement' => 'paye',
        'montant' => 15000
    ];
    
    try {
        $consultation = new \App\Models\Consultation();
        foreach ($testData as $key => $value) {
            $consultation->$key = $value;
        }
        
        echo "✅ Tous les champs peuvent être assignés\n";
        echo "Données test :\n";
        foreach ($testData as $key => $value) {
            echo "  $key: $value\n";
        }
        
    } catch (\Exception $e) {
        echo "❌ Erreur lors de l'assignation : " . $e->getMessage() . "\n";
    }
    
    echo "\n=== Vérification du modèle Consultation ===\n";
    
    $model = new \App\Models\Consultation();
    $fillable = $model->getFillable();
    
    echo "Champs fillables du modèle :\n";
    foreach ($fillable as $field) {
        echo "- $field\n";
    }
    
    echo "\nVérification des nouveaux champs dans fillables :\n";
    foreach ($requiredFields as $field) {
        if (in_array($field, $fillable)) {
            echo "✅ $field : dans fillables\n";
        } else {
            echo "❌ $field : MANQUE dans fillables\n";
        }
    }
    
    echo "\n=== Test de validation ===\n";
    
    // Test des règles de validation si elles existent
    if (method_exists($model, 'validationRules')) {
        $rules = $model->validationRules();
        echo "Règles de validation :\n";
        foreach ($rules as $field => $rule) {
            echo "- $field: $rule\n";
        }
    } else {
        echo "ℹ️  Pas de méthode validationRules() trouvée\n";
    }
    
    echo "\n=== Vérification terminée ===\n";
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
