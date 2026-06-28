<?php

// Test détaillé pour vérifier le statut RDV
$url = 'http://127.0.0.1:8000/api/registre-pf';

echo "Test du statut RDV calculé...\n";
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
curl_close($ch);

echo "Code HTTP: $http_code\n\n";

if ($http_code == 200) {
    $data = json_decode($response, true);
    if ($data && isset($data['success']) && $data['success']) {
        echo "✅ API fonctionne !\n\n";
        
        if (isset($data['data']['data'])) {
            echo "Entrées trouvées:\n";
            foreach ($data['data']['data'] as $index => $registre) {
                echo "  Entrée " . ($index + 1) . ":\n";
                echo "    ID: " . $registre['id'] . "\n";
                echo "    Nom: " . $registre['nom_et_prenom'] . "\n";
                echo "    RDV: " . ($registre['rdv'] ?? 'NULL') . "\n";
                echo "    Statut RDV: " . ($registre['rdv_status'] ?? 'NON DÉFINI') . "\n";
                echo "\n";
            }
        }
    } else {
        echo "❌ Réponse invalide\n";
    }
} else {
    echo "❌ Erreur HTTP $http_code\n";
    echo "Réponse: $response\n";
}

echo "\nTest terminé.\n";
