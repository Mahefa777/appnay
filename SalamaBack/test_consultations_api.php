<?php
// Script pour tester l'API des consultations

$apiUrl = 'http://127.0.0.1:8000/api/consultations';

// Test 1: Sans paramètres
echo "=== TEST 1: Sans paramètres ===\n";
$response = file_get_contents($apiUrl);
$data = json_decode($response, true);
if (isset($data['success'])) {
    echo "✅ Succès: " . count($data['data'] ?? []) . " consultations\n";
} else {
    echo "❌ Erreur: " . json_encode($data) . "\n";
}

echo "\n";

// Test 2: Avec recherche
echo "=== TEST 2: Avec recherche ===\n";
$url2 = $apiUrl . '?search=test';
$response2 = file_get_contents($url2);
$data2 = json_decode($response2, true);
if (isset($data2['success'])) {
    echo "✅ Succès: " . count($data2['data'] ?? []) . " résultats\n";
} else {
    echo "❌ Erreur: " . ($data2['message'] ?? json_encode($data2)) . "\n";
}

echo "\n";

// Test 3: Avec filtre statut_paiement
echo "=== TEST 3: Avec filtre statut_paiement ===\n";
$url3 = $apiUrl . '?statut_paiement=paye';
$response3 = file_get_contents($url3);
$data3 = json_decode($response3, true);
if (isset($data3['success'])) {
    echo "✅ Succès: " . count($data3['data'] ?? []) . " consultations payées\n";
} else {
    echo "❌ Erreur: " . ($data3['message'] ?? json_encode($data3)) . "\n";
}

echo "\n";

// Test 4: Avec filtre statut (type de consultation)
echo "=== TEST 4: Avec filtre statut (type) ===\n";
$url4 = $apiUrl . '?statut=consultation_generale';
$response4 = file_get_contents($url4);
$data4 = json_decode($response4, true);
if (isset($data4['success'])) {
    echo "✅ Succès: " . count($data4['data'] ?? []) . " consultations générales\n";
} else {
    echo "❌ Erreur: " . ($data4['message'] ?? json_encode($data4)) . "\n";
}

echo "\n";

// Test 5: Avec tri
echo "=== TEST 5: Avec tri par date ===\n";
$url5 = $apiUrl . '?sort_by=date&sort_order=desc';
$response5 = file_get_contents($url5);
$data5 = json_decode($response5, true);
if (isset($data5['success'])) {
    echo "✅ Succès: Tri par date\n";
} else {
    echo "❌ Erreur: " . ($data5['message'] ?? json_encode($data5)) . "\n";
}

echo "\n=== TESTS TERMINÉS ===\n";
