<?php

// Test final de tous les endpoints du Registre PF
$endpoints = [
    '/api/registre-pf',
    '/api/registre-pf/statistiques',
    '/api/registre-pf/alertes',
    '/api/registre-pf/export'
];

$success_count = 0;
$total_count = count($endpoints);

foreach ($endpoints as $endpoint) {
    echo "Test de l'endpoint: $endpoint\n";
    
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
    curl_close($ch);
    
    echo "  Status: $http_code\n";
    
    if ($http_code == 200) {
        $data = json_decode($response, true);
        if ($data && isset($data['success'])) {
            echo "  ✅ Succès: " . ($data['success'] ? 'Oui' : 'Non') . "\n";
            $success_count++;
        } else {
            echo "  ⚠️ Réponse JSON invalide\n";
        }
    } else {
        echo "  ❌ Erreur HTTP $http_code\n";
    }
    
    echo "\n";
}

echo "=== RÉSULTAT FINAL ===\n";
echo "Endpoints réussis: $success_count/$total_count\n";

if ($success_count == $total_count) {
    echo "🎉 TOUS LES ENDPOINTS FONCTIONNENT !\n";
} else {
    echo "⚠️ Certains endpoints ont des erreurs\n";
}

echo "\nTests terminés.\n";
