<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== DÉBOGAGE DE L'INSERTION DES DONNÉES ===\n\n";

try {
    // 1. Créer une consultation test avec tous les champs problématiques
    echo "1. CRÉATION D'UNE CONSULTATION TEST COMPLÈTE:\n";
    
    $testData = [
        'nom' => 'Test',
        'prenom' => 'Insertion',
        'age' => 35,
        'sexe' => 'M',
        'telephone' => '0341234567',
        'motif' => 'consultation_generale',
        'date' => '2026-05-09',
        'heure' => '14:00:00',
        'doctor_id' => 1,
        'statut_paiement' => 'paye',
        'montant' => 15000,
        
        // Champs problématiques
        'glycemie' => '1.2 g/L',
        'tdr' => 'positif',
        'traitement_recu' => 'Test traitement reçu',
        'equipe_garde' => 'Test équipe de garde',
        'antecedents_medicaux' => 'Test antécédents',
        
        // Autres champs
        'tension' => '120/80',
        'temperature' => 37.5,
        'spo2' => 98,
        'fc' => 72,
        'diagnostic' => 'Test diagnostic',
        'symptomes' => 'Test symptomes',
        'traitement' => 'Test traitement',
        'hdm' => 'Test HDM',
        'cat' => 'Test CAT',
    ];
    
    echo "Données à insérer:\n";
    foreach ($testData as $key => $value) {
        echo "- $key: $value\n";
    }
    
    // 2. Tester l'insertion via le modèle
    echo "\n2. TEST D'INSERTION VIA LE MODÈLE:\n";
    $consultation = new \App\Models\Consultation();
    
    foreach ($testData as $key => $value) {
        $consultation->$key = $value;
    }
    
    $consultation->save();
    
    echo "✅ Consultation créée avec ID: " . $consultation->id . "\n";
    
    // 3. Vérifier immédiatement les données insérées
    echo "\n3. VÉRIFICATION DES DONNÉES INSÉRÉES:\n";
    $savedConsultation = \App\Models\Consultation::find($consultation->id);
    
    $problematicFields = ['glycemie', 'tdr', 'traitement_recu', 'equipe_garde'];
    
    foreach ($problematicFields as $field) {
        $value = $savedConsultation->$field;
        echo "- $field: " . ($value ?? 'NULL') . "\n";
    }
    
    // 4. Tester l'API controller
    echo "\n4. TEST DU CONTRÔLEUR API:\n";
    $controller = new \App\Http\Controllers\Api\ConsultationController();
    
    // Créer une requête simulée
    $request = new \Illuminate\Http\Request();
    $request->merge($testData);
    
    echo "Données envoyées au contrôleur:\n";
    foreach ($testData as $key => $value) {
        echo "- $key: $value\n";
    }
    
    // Tester la méthode store
    $response = $controller->store($request);
    $responseData = json_decode($response->getContent(), true);
    
    if ($responseData['success']) {
        echo "✅ API store fonctionne - ID: " . $responseData['data']['id'] . "\n";
        
        // Vérifier les champs problématiques dans la réponse API
        $apiConsultation = $responseData['data'];
        echo "\nDonnées retournées par l'API:\n";
        foreach ($problematicFields as $field) {
            $value = $apiConsultation[$field] ?? 'NULL';
            echo "- $field: $value\n";
        }
    } else {
        echo "❌ Erreur API: " . $responseData['message'] . "\n";
    }
    
    // 5. Vérifier les règles de validation
    echo "\n5. VÉRIFICATION DES RÈGLES DE VALIDATION:\n";
    $validationRules = \App\Models\Consultation::validationRules();
    
    echo "Règles de validation:\n";
    foreach ($validationRules as $field => $rules) {
        if (in_array($field, $problematicFields)) {
            echo "- $field: " . implode(', ', $rules) . "\n";
        }
    }
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
    echo "Trace:\n" . $e->getTraceAsString() . "\n";
}
