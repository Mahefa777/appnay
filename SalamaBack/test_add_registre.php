<?php

// Test pour reproduire l'erreur 500 lors de l'ajout de registre-pf
$url = 'http://127.0.0.1:8000/api/registre-pf';

$data = [
    'nom_et_prenom' => 'TEST ERREUR 500',
    'age' => '30 ans',
    'add_tel_prof' => 'test@example.com',
    'produit_ddr' => 'DDR Test',
    'ddr_pourcent' => '50%',
    'rdv' => '2026-05-20'
];

echo "Test d'ajout de registre-pf pour reproduire l'erreur 500...\n";
echo "URL: $url\n";
echo "Données envoyées:\n";
print_r($data);
echo "\n";

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Accept: application/json'
]);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

echo "Code HTTP: $http_code\n";
echo "Erreur cURL: $error\n\n";

if ($http_code == 201) {
    $result = json_decode($response, true);
    if ($result && $result['success']) {
        echo "✅ Création réussie !\n";
        echo "ID: " . $result['data']['id'] . "\n";
        echo "Nom: " . $result['data']['nom_et_prenom'] . "\n";
    } else {
        echo "❌ Réponse invalide\n";
    }
} else {
    echo "❌ Erreur HTTP $http_code\n";
    echo "Réponse: $response\n";
}

echo "\nTest terminé.\n";
