<?php

// Test HTTP API
$url = 'http://localhost:8000/api/registre-pf';

echo "Test HTTP API pour /api/registre-pf\n";
echo "URL: $url\n\n";

// Configuration du contexte
$options = [
    'http' => [
        'method' => 'GET',
        'header' => [
            'Content-Type: application/json',
            'Accept: application/json'
        ],
        'timeout' => 10
    ]
];

$context = stream_context_create($options);

try {
    echo "Envoi de la requête...\n";
    $response = file_get_contents($url, false, $context);
    
    echo "✅ Réponse reçue:\n";
    echo $response . "\n";
    
} catch (Exception $e) {
    echo "❌ Erreur: " . $e->getMessage() . "\n";
    
    // Essayer d'obtenir plus de détails sur l'erreur
    if (isset($http_response_header)) {
        echo "Headers de réponse:\n";
        print_r($http_response_header);
    }
}

echo "\nTest terminé.\n";
