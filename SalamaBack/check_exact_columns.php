<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== VÉRIFICATION EXACTE DES COLONNES TDR ET GLYCÉMIE ===\n\n";

try {
    // 1. Vérifier si les colonnes existent vraiment
    echo "1. VÉRIFICATION DES COLONNES TDR ET GLYCÉMIE:\n";
    
    $columns = DB::select("SHOW COLUMNS FROM consultations WHERE Field IN ('glycemie', 'tdr', 'traitement_recu')");
    
    if (empty($columns)) {
        echo "❌ Les colonnes glycemie, tdr, traitement_recu n'existent PAS dans la base\n";
        
        // Créer les colonnes manquantes
        echo "\n2. CRÉATION DES COLONNES MANQUANTES:\n";
        
        // Ajouter glycemie
        DB::statement("ALTER TABLE consultations ADD COLUMN glycemie TEXT NULL AFTER equipe_garde");
        echo "✅ Colonne glycemie ajoutée\n";
        
        // Ajouter tdr
        DB::statement("ALTER TABLE consultations ADD COLUMN tdr ENUM('positif', 'negatif') NULL AFTER glycemie");
        echo "✅ Colonne tdr ajoutée\n";
        
        // Ajouter traitement_recu
        DB::statement("ALTER TABLE consultations ADD COLUMN traitement_recu TEXT NULL AFTER tdr");
        echo "✅ Colonne traitement_recu ajoutée\n";
        
    } else {
        echo "✅ Les colonnes existent déjà:\n";
        foreach ($columns as $column) {
            echo "- {$column->Field} ({$column->Type})\n";
        }
    }
    
    // 2. Vérifier après création
    echo "\n3. VÉRIFICATION APRÈS CRÉATION/MODIFICATION:\n";
    $allColumns = DB::select("SHOW COLUMNS FROM consultations WHERE Field IN ('glycemie', 'tdr', 'traitement_recu')");
    
    foreach ($allColumns as $column) {
        echo "✅ {$column->Field}: {$column->Type}\n";
    }
    
    // 3. Mettre à jour le modèle pour inclure ces champs dans fillables
    echo "\n4. MISE À JOUR DU MODÈLE:\n";
    $modelPath = app_path('Models/Consultation.php');
    $modelContent = file_get_contents($modelPath);
    
    // Vérifier si les champs sont dans fillables
    if (strpos($modelContent, "'glycemie'") === false) {
        echo "❌ glycemie n'est pas dans les fillables du modèle\n";
    } else {
        echo "✅ glycemie est dans les fillables du modèle\n";
    }
    
    if (strpos($modelContent, "'tdr'") === false) {
        echo "❌ tdr n'est pas dans les fillables du modèle\n";
    } else {
        echo "✅ tdr est dans les fillables du modèle\n";
    }
    
    if (strpos($modelContent, "'traitement_recu'") === false) {
        echo "❌ traitement_recu n'est pas dans les fillables du modèle\n";
    } else {
        echo "✅ traitement_recu est dans les fillables du modèle\n";
    }
    
    // 4. Créer une consultation test avec les nouveaux champs
    echo "\n5. CRÉATION D'UNE CONSULTATION TEST:\n";
    $testConsultation = new \App\Models\Consultation();
    $testConsultation->nom = 'Test';
    $testConsultation->prenom = 'Colonnes';
    $testConsultation->age = 30;
    $testConsultation->sexe = 'M';
    $testConsultation->telephone = '0341234567';
    $testConsultation->motif = 'consultation_generale';
    $testConsultation->date = now();
    $testConsultation->heure = now()->format('H:i');
    $testConsultation->doctor_id = 1;
    $testConsultation->statut_paiement = 'paye';
    $testConsultation->montant = 10000;
    
    // Ajouter les nouveaux champs
    $testConsultation->glycemie = '1.0 g/L';
    $testConsultation->tdr = 'positif';
    $testConsultation->traitement_recu = 'Test traitement reçu';
    $testConsultation->antecedents_medicaux = 'Test antécédents';
    
    $testConsultation->save();
    
    echo "✅ Consultation test créée avec ID: " . $testConsultation->id . "\n";
    echo "   Glycémie: " . $testConsultation->glycemie . "\n";
    echo "   TDR: " . $testConsultation->tdr . "\n";
    echo "   Traitement reçu: " . $testConsultation->traitement_recu . "\n";
    
    // 5. Tester l'API
    echo "\n6. TEST DE L'API:\n";
    $controller = new \App\Http\Controllers\Api\ConsultationController();
    $response = $controller->show($testConsultation->id);
    $responseData = json_decode($response->getContent(), true);
    
    if ($responseData['success']) {
        echo "✅ API fonctionne\n";
        $consultation = $responseData['data'];
        echo "Glycémie: " . ($consultation['glycemie'] ?? 'NULL') . "\n";
        echo "TDR: " . ($consultation['tdr'] ?? 'NULL') . "\n";
        echo "Traitement reçu: " . ($consultation['traitement_recu'] ?? 'NULL') . "\n";
    } else {
        echo "❌ Erreur API: " . $responseData['message'] . "\n";
    }
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
