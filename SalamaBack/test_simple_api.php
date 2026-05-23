<?php

// Test simple pour vérifier si l'API fonctionne maintenant
$url = 'http://127.0.0.1:8000/api/registre-pf?page=1&per_page=15&search=&date_debut=&date_fin=&rdv_status=';

echo "Test simple de l'API Registre PF...\n";
echo "URL: $url\n\n";

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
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

echo "Code HTTP: $http_code\n";
echo "Erreur cURL: $error\n\n";

if ($http_code == 200) {
    $data = json_decode($response, true);
    if ($data && isset($data['success'])) {
        echo "✅ API fonctionne !\n";
        echo "Succès: " . ($data['success'] ? 'Oui' : 'Non') . "\n";
        if (isset($data['data']['total'])) {
            echo "Total: " . $data['data']['total'] . "\n";
        }
    } else {
        echo "⚠️ Réponse JSON invalide\n";
    }
} else {
    echo "❌ Erreur HTTP $http_code\n";
    echo "Réponse: $response\n";
}

echo "\nTest terminé.\n";
