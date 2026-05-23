<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== TEST DE L'API POUR LE FRONTEND ===\n\n";

try {
    // 1. Tester l'API index (liste des consultations)
    echo "1. TEST API INDEX (LISTE):\n";
    $controller = new \App\Http\Controllers\Api\ConsultationController();
    $request = new \Illuminate\Http\Request();
    $response = $controller->index($request);
    $responseData = json_decode($response->getContent(), true);
    
    if ($responseData['success'] && isset($responseData['data']['data'])) {
        echo "✅ API index fonctionne\n";
        echo "Nombre de consultations retournées: " . count($responseData['data']['data']) . "\n";
        
        // Prendre la première consultation pour le test
        $firstConsultation = $responseData['data']['data'][0] ?? null;
        if ($firstConsultation) {
            echo "\nPremière consultation (ID: {$firstConsultation['id']}):\n";
            echo "Nom: {$firstConsultation['nom']} {$firstConsultation['prenom']}\n";
            echo "Glycémie: " . ($firstConsultation['glycemie'] ?? 'NULL') . "\n";
            echo "TDR: " . ($firstConsultation['tdr'] ?? 'NULL') . "\n";
            echo "Traitement reçu: " . ($firstConsultation['traitement_recu'] ?? 'NULL') . "\n";
            echo "Antécédents: " . ($firstConsultation['antecedents_medicaux'] ?? 'NULL') . "\n";
        }
    } else {
        echo "❌ Erreur API index: " . ($responseData['message'] ?? 'Unknown error') . "\n";
    }
    
    // 2. Tester l'API show (détails d'une consultation)
    echo "\n2. TEST API SHOW (DÉTAILS):\n";
    $testId = 14; // ID de "Test Médical" qui a des données
    $showResponse = $controller->show($testId);
    $showData = json_decode($showResponse->getContent(), true);
    
    if ($showData['success'] && isset($showData['data'])) {
        echo "✅ API show fonctionne pour ID: $testId\n";
        $consultation = $showData['data'];
        
        echo "Consultation: {$consultation['nom']} {$consultation['prenom']}\n";
        echo "Glycémie: " . ($consultation['glycemie'] ?? 'NULL') . "\n";
        echo "TDR: " . ($consultation['tdr'] ?? 'NULL') . "\n";
        echo "Traitement reçu: " . ($consultation['traitement_recu'] ?? 'NULL') . "\n";
        echo "Antécédents: " . ($consultation['antecedents_medicaux'] ?? 'NULL') . "\n";
        
        // Simuler ce que le frontend ferait
        echo "\nSimulation frontend:\n";
        echo "consultation.glycemie: " . ($consultation['glycemie'] ?? 'NULL') . "\n";
        echo "consultation.tdr: " . ($consultation['tdr'] ?? 'NULL') . "\n";
        echo "consultation.traitement_recu: " . ($consultation['traitement_recu'] ?? 'NULL') . "\n";
        echo "consultation.antecedents_medicaux: " . ($consultation['antecedents_medicaux'] ?? 'NULL') . "\n";
        
    } else {
        echo "❌ Erreur API show: " . ($showData['message'] ?? 'Unknown error') . "\n";
    }
    
    // 3. Tester avec une consultation qui n'a pas de données médicales
    echo "\n3. TEST AVEC CONSULTATION SANS DONNÉES MÉDICALES:\n";
    $emptyId = 15; // ID de "JEAN Pole" qui n'a pas de données médicales
    $emptyResponse = $controller->show($emptyId);
    $emptyData = json_decode($emptyResponse->getContent(), true);
    
    if ($emptyData['success'] && isset($emptyData['data'])) {
        echo "✅ API show fonctionne pour ID: $emptyId\n";
        $consultation = $emptyData['data'];
        
        echo "Consultation: {$consultation['nom']} {$consultation['prenom']}\n";
        echo "Glycémie: " . ($consultation['glycemie'] ?? 'NULL') . "\n";
        echo "TDR: " . ($consultation['tdr'] ?? 'NULL') . "\n";
        echo "Traitement reçu: " . ($consultation['traitement_recu'] ?? 'NULL') . "\n";
        echo "Antécédents: " . ($consultation['antecedents_medicaux'] ?? 'NULL') . "\n";
        
        // Simulation des valeurs par défaut du frontend
        echo "\nValeurs par défaut frontend:\n";
        echo "Glycémie affichée: " . ($consultation['glycemie'] ?: 'Non mesuré') . "\n";
        echo "TDR affiché: " . ($consultation['tdr'] ?: 'Non effectué') . "\n";
        echo "Traitement reçu affiché: " . ($consultation['traitement_recu'] ?: 'Non spécifié') . "\n";
        echo "Antécédents affichés: " . ($consultation['antecedents_medicaux'] ?: 'Non spécifié') . "\n";
        
    } else {
        echo "❌ Erreur API show: " . ($emptyData['message'] ?? 'Unknown error') . "\n";
    }
    
    // 4. Vérifier la structure JSON complète
    echo "\n4. STRUCTURE JSON COMPLÈTE:\n";
    echo "Réponse API show (ID: $testId):\n";
    echo json_encode($showData['data'], JSON_PRETTY_PRINT) . "\n";
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
