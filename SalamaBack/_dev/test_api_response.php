<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Test de la réponse API pour les consultations ===\n\n";

try {
    // Simuler une requête API
    $request = new \Illuminate\Http\Request();
    $controller = new \App\Http\Controllers\Api\ConsultationController();
    
    echo "Test de la méthode index (liste des consultations):\n";
    $response = $controller->index($request);
    $data = json_decode($response->getContent(), true);
    
    if ($data['success'] && isset($data['data']['data'])) {
        echo "✅ API index fonctionne\n";
        echo "Nombre de consultations: " . count($data['data']['data']) . "\n";
        
        // Chercher notre consultation test (ID: 10)
        $testConsultation = null;
        foreach ($data['data']['data'] as $consultation) {
            if ($consultation['id'] == 10) {
                $testConsultation = $consultation;
                break;
            }
        }
        
        if ($testConsultation) {
            echo "\n=== Consultation test trouvée dans la liste ===\n";
            echo "ID: " . $testConsultation['id'] . "\n";
            echo "Glycémie: " . ($testConsultation['glycemie'] ?? 'NULL') . "\n";
            echo "TDR: " . ($testConsultation['tdr'] ?? 'NULL') . "\n";
            echo "Antécédents médicaux: " . ($testConsultation['antecedents_medicaux'] ?? 'NULL') . "\n";
            echo "Traitement reçu: " . ($testConsultation['traitement_recu'] ?? 'NULL') . "\n";
        } else {
            echo "\n❌ Consultation test (ID: 10) non trouvée dans la liste\n";
        }
    } else {
        echo "❌ Erreur dans la réponse API index\n";
    }
    
    echo "\nTest de la méthode show (détails d'une consultation):\n";
    $showResponse = $controller->show(10);
    $showData = json_decode($showResponse->getContent(), true);
    
    if ($showData['success'] && isset($showData['data'])) {
        echo "✅ API show fonctionne\n";
        $consultation = $showData['data'];
        echo "\n=== Détails de la consultation ===\n";
        echo "ID: " . $consultation['id'] . "\n";
        echo "Glycémie: " . ($consultation['glycemie'] ?? 'NULL') . "\n";
        echo "TDR: " . ($consultation['tdr'] ?? 'NULL') . "\n";
        echo "Antécédents médicaux: " . ($consultation['antecedents_medicaux'] ?? 'NULL') . "\n";
        echo "Traitement reçu: " . ($consultation['traitement_recu'] ?? 'NULL') . "\n";
        
        // Afficher tous les champs disponibles
        echo "\n=== Tous les champs disponibles ===\n";
        foreach ($consultation as $key => $value) {
            if (is_string($value) || is_numeric($value)) {
                $displayValue = strlen($value) > 50 ? substr($value, 0, 50) . '...' : $value;
                echo "$key: $displayValue\n";
            }
        }
    } else {
        echo "❌ Erreur dans la réponse API show\n";
        echo "Message: " . ($showData['message'] ?? 'Unknown error') . "\n";
    }
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
