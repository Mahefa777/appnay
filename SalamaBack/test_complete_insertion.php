<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Test d'insertion complète avec tous les champs médicaux ===\n\n";

try {
    // Données complètes comme elles viendraient du frontend
    $consultationData = [
        // Informations patient
        'nom' => 'Test Complet',
        'prenom' => 'Patient',
        'telephone' => '0341234567',
        'age' => 45,
        'sexe' => 'M',
        'profession' => 'Développeur',
        'adresse' => 'Antananarivo',
        'groupe_sanguin' => 'O+',
        'poids' => 70.5,
        'taille' => 175,
        'tension' => '120/80',
        'temperature' => 37.5,
        'spo2' => 98,
        'fc' => 72,
        'ddr' => null,
        'dpa' => null,
        
        // Informations consultation
        'motif' => 'consultation_generale',
        'autre_motif' => null,
        'type_consultation' => 'generale',
        'diagnostic' => 'État de santé général bon',
        'symptomes' => 'Légère fatigue',
        'traitement' => 'Repos et hydratation',
        'equipe_garde' => null,
        'hdm' => null,
        'cat' => null,
        'observations' => null,
        'prescription' => null,
        'montant' => 15000,
        'statut_paiement' => 'paye',
        
        // Champs médicaux supplémentaires
        'glycemie' => '1.1 g/L',
        'tdr' => 'negatif',
        'antecedents_medicaux' => 'Hypertension légère',
        'traitement_recu' => 'Paracétamol 500mg ce matin',
        
        // Champs automatiques
        'doctor_id' => 1,
        'date' => '2026-05-09',
        'heure' => '10:30:00',
        'patient_id' => null
    ];
    
    echo "Données à insérer:\n";
    foreach ($consultationData as $key => $value) {
        echo "- $key: " . ($value ?? 'NULL') . "\n";
    }
    
    echo "\n=== Test de validation ===\n";
    $validator = \Illuminate\Support\Facades\Validator::make($consultationData, \App\Models\Consultation::validationRules());
    
    if ($validator->fails()) {
        echo "❌ Erreurs de validation:\n";
        foreach ($validator->errors()->all() as $error) {
            echo "- $error\n";
        }
    } else {
        echo "✅ Validation réussie\n";
    }
    
    echo "\n=== Test d'insertion ===\n";
    $consultation = new \App\Models\Consultation();
    
    foreach ($consultationData as $key => $value) {
        $consultation->$key = $value;
    }
    
    $consultation->save();
    
    echo "✅ Consultation créée avec ID: " . $consultation->id . "\n";
    
    echo "\n=== Vérification des données sauvegardées ===\n";
    $savedConsultation = \App\Models\Consultation::find($consultation->id);
    
    $champsMedicaux = ['glycemie', 'tdr', 'antecedents_medicaux', 'traitement_recu'];
    foreach ($champsMedicaux as $champ) {
        $value = $savedConsultation->$champ ?? 'NULL';
        echo "- $champ: $value\n";
    }
    
    echo "\n=== Test de la réponse API ===\n";
    $controller = new \App\Http\Controllers\Api\ConsultationController();
    $request = new \Illuminate\Http\Request();
    
    // Simuler la création via l'API
    $request->merge($consultationData);
    $response = $controller->store($request);
    $responseData = json_decode($response->getContent(), true);
    
    if ($responseData['success']) {
        echo "✅ API store fonctionne\n";
        echo "ID de la nouvelle consultation: " . $responseData['data']['id'] . "\n";
        
        // Vérifier les champs médicaux dans la réponse
        echo "\nChamps médicaux dans la réponse API:\n";
        foreach ($champsMedicaux as $champ) {
            $value = $responseData['data'][$champ] ?? 'NULL';
            echo "- $champ: $value\n";
        }
    } else {
        echo "❌ Erreur API: " . $responseData['message'] . "\n";
    }
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
