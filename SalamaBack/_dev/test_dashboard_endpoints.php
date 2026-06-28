<?php

// Test des endpoints dashboard et consultations
$endpoints = [
    '/api/dashboard/stats',
    '/api/consultations',
    '/api/consultations?limit=5'
];

foreach ($endpoints as $endpoint) {
    echo "Test de l'endpoint: $endpoint\n";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'http://127.0.0.1:8000' . $endpoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, false);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Accept: application/json'
    ]);
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    echo "  Status: $http_code\n";
    
    if ($http_code == 200) {
        $data = json_decode($response, true);
        if ($data && isset($data['success'])) {
            echo "  ✅ Succès: " . ($data['success'] ? 'Oui' : 'Non') . "\n";
            if (isset($data['data'])) {
                if (is_array($data['data'])) {
                    echo "  Données: " . count($data['data']) . " éléments\n";
                } else {
                    echo "  Données: " . json_encode(array_keys($data['data'])) . "\n";
                }
            }
        } else {
            echo "  ⚠️ Réponse JSON invalide\n";
            echo "  Réponse: $response\n";
        }
    } else {
        echo "  ❌ Erreur HTTP $http_code\n";
        echo "  Réponse: $response\n";
    }
    
    echo "\n";
}

echo "Tests terminés.\n";
