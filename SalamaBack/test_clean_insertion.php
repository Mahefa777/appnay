<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Test d'insertion complète avec les champs existants seulement ===\n\n";

try {
    // Données complètes comme elles viendraient du frontend (champs existants seulement)
    $consultationData = [
        // Informations patient
        'nom' => 'Test Propre',
        'prenom' => 'Patient',
        'telephone' => '0349876543',
        'age' => 35,
        'sexe' => 'F',
        'profession' => 'Infirmière',
        'adresse' => 'Fianarantsoa',
        'groupe_sanguin' => 'A+',
        'poids' => 65.0,
        'taille' => 165,
        'tension' => '110/70',
        'temperature' => 36.8,
        'spo2' => 99,
        'fc' => 68,
        'ddr' => null,
        'dpa' => null,
        
        // Informations consultation
        'motif' => 'consultation_generale',
        'autre_motif' => null,
        'type_consultation' => 'generale',
        'diagnostic' => 'Examen général satisfaisant',
        'symptomes' => 'Léger mal de tête',
        'traitement' => 'Repos et surveillance',
        'equipe_garde' => null,
        'hdm' => 'Reposer 24h',
        'cat' => 'Revenir si symptômes persistent',
        'montant' => 12000,
        'statut_paiement' => 'paye',
        
        // Champs médicaux supplémentaires
        'glycemie' => '0.9 g/L',
        'tdr' => 'positif',
        'antecedents_medicaux' => 'Allergie aux pénicillines',
        'traitement_recu' => 'Ibuprofène 400mg il y a 2h',
        
        // Champs automatiques
        'doctor_id' => 1,
        'date' => '2026-05-09',
        'heure' => '11:00:00',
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
    
    echo "\n=== Test de la réponse API (show) ===\n";
    $controller = new \App\Http\Controllers\Api\ConsultationController();
    $response = $controller->show($consultation->id);
    $responseData = json_decode($response->getContent(), true);
    
    if ($responseData['success']) {
        echo "✅ API show fonctionne\n";
        
        // Vérifier les champs médicaux dans la réponse
        echo "\nChamps médicaux dans la réponse API:\n";
        foreach ($champsMedicaux as $champ) {
            $value = $responseData['data'][$champ] ?? 'NULL';
            echo "- $champ: $value\n";
        }
    } else {
        echo "❌ Erreur API: " . $responseData['message'] . "\n";
    }
    
    echo "\n=== Test de la réponse API (index) ===\n";
    $request = new \Illuminate\Http\Request();
    $indexResponse = $controller->index($request);
    $indexData = json_decode($indexResponse->getContent(), true);
    
    if ($indexData['success'] && isset($indexData['data']['data'])) {
        echo "✅ API index fonctionne\n";
        
        // Chercher notre consultation dans la liste
        $foundConsultation = null;
        foreach ($indexData['data']['data'] as $consultation) {
            if ($consultation['id'] == $savedConsultation->id) {
                $foundConsultation = $consultation;
                break;
            }
        }
        
        if ($foundConsultation) {
            echo "\nChamps médicaux dans la liste API:\n";
            foreach ($champsMedicaux as $champ) {
                $value = $foundConsultation[$champ] ?? 'NULL';
                echo "- $champ: $value\n";
            }
        } else {
            echo "❌ Consultation non trouvée dans la liste\n";
        }
    } else {
        echo "❌ Erreur API index: " . $indexData['message'] . "\n";
    }
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
