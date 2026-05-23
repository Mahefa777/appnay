<?php

// Test pour vérifier que la date est automatiquement ajoutée lors de la création
$url = 'http://127.0.0.1:8000/api/registre-pf';

$data = [
    'nom_et_prenom' => 'TEST AUTO DATE',
    'age' => '25 ans',
    'add_tel_prof' => 'test@example.com',
    'produit_ddr' => 'DDR Test',
    'ddr_pourcent' => '50%',
    'rdv' => '2026-05-20'
];

echo "Test de création avec date automatique...\n";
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
curl_close($ch);

echo "Code HTTP: $http_code\n\n";

if ($http_code == 201) {
    $result = json_decode($response, true);
    if ($result && $result['success']) {
        echo "✅ Création réussie !\n";
        echo "Date du registre: " . $result['data']['date_registre'] . "\n";
        echo "Nom: " . $result['data']['nom_et_prenom'] . "\n";
        echo "Statut RDV: " . $result['data']['rdv_status'] . "\n";
    } else {
        echo "❌ Réponse invalide\n";
    }
} else {
    echo "❌ Erreur HTTP $http_code\n";
    echo "Réponse: $response\n";
}

echo "\nTest terminé.\n";
