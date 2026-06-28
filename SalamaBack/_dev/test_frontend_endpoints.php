<?php

// Test exact des endpoints utilisés par le frontend
$endpoints = [
    '/api/registre-pf?page=1&per_page=15&search=&date_debut=&date_fin=&rdv_status=',
    '/api/registre-pf/statistiques',
    '/api/registre-pf/alertes',
    '/api/registre-pf/export'
];

foreach ($endpoints as $endpoint) {
    echo "Test de l'endpoint exact: $endpoint\n";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'http://127.0.0.1:8000' . $endpoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Accept: application/json'
    ]);
    curl_setopt($ch, CURLOPT_HEADER, false);
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    echo "  Status: $http_code\n";
    
    if ($error) {
        echo "  ❌ Erreur cURL: $error\n";
    } elseif ($http_code == 200) {
        $data = json_decode($response, true);
        if ($data && isset($data['success'])) {
            echo "  ✅ Succès: " . ($data['success'] ? 'Oui' : 'Non') . "\n";
        } else {
            echo "  ⚠️ Réponse JSON invalide\n";
        }
    } else {
        echo "  ❌ Erreur HTTP $http_code\n";
        echo "  Réponse: $response\n";
    }
    
    echo "\n";
}

echo "Tests terminés.\n";
