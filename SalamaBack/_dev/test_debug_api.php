<?php

// Test direct de l'API avec debug
$url = 'http://127.0.0.1:8000/api/registre-pf';

echo "Test de l'API Registre PF avec debug...\n";
echo "URL: $url\n\n";

// Test avec curl pour voir la réponse exacte
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Accept: application/json'
]);
curl_setopt($ch, CURLOPT_VERBOSE, true);
curl_setopt($ch, CURLOPT_HEADER, true);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

echo "Code HTTP: $http_code\n";
echo "Erreur cURL: $error\n\n";

if ($error) {
    echo "Erreur cURL: $error\n";
} else {
    // Séparer headers et body
    $header_size = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    $headers = substr($response, 0, $header_size);
    $body = substr($response, $header_size);
    
    echo "Headers de réponse:\n";
    echo $headers . "\n\n";
    
    echo "Body de réponse:\n";
    echo $body . "\n\n";
    
    // Essayer de décoder le JSON
    $data = json_decode($body, true);
    if ($data === null) {
        echo "❌ Réponse JSON invalide\n";
        echo "Erreur JSON: " . json_last_error_msg() . "\n";
    } else {
        echo "✅ Réponse JSON valide\n";
        print_r($data);
    }
}

echo "\nTest terminé.\n";
