<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Création d'une consultation test avec données médicales complètes ===\n\n";

try {
    $consultation = new \App\Models\Consultation();
    $consultation->date = now();
    $consultation->heure = now()->format('H:i');
    $consultation->motif = 'consultation_generale';
    
    // Champs médicaux avec des données réelles
    $consultation->glycemie = '1.15 g/L';
    $consultation->tdr = 'negatif';
    $consultation->antecedents_medicaux = 'Hypertension artérielle, diabète type 2';
    $consultation->traitement_recu = 'Metformine 850mg 2x/jour, Amlodipine 5mg 1x/jour';
    
    $consultation->doctor_id = 1;
    $consultation->statut_paiement = 'paye';
    $consultation->montant = 18000;
    $consultation->nom = 'Test';
    $consultation->prenom = 'Médical';
    $consultation->age = 52;
    $consultation->sexe = 'M';
    $consultation->telephone = '0345678901';
    $consultation->diagnostic = 'Diabète équilibré, HTA contrôlée';
    $consultation->symptomes = 'Patient asymptomatique';
    $consultation->traitement = 'Continuer traitement actuel';
    $consultation->save();
    
    echo "✅ Consultation test créée avec ID: " . $consultation->id . "\n";
    
    // Vérifier que les données sont bien sauvegardées
    $savedConsultation = \App\Models\Consultation::find($consultation->id);
    echo "\n=== Vérification des données médicales sauvegardées ===\n";
    echo "Glycémie: " . ($savedConsultation->glycemie ?? 'NULL') . "\n";
    echo "TDR: " . ($savedConsultation->tdr ?? 'NULL') . "\n";
    echo "Antécédents médicaux: " . ($savedConsultation->antecedents_medicaux ?? 'NULL') . "\n";
    echo "Traitement reçu: " . ($savedConsultation->traitement_recu ?? 'NULL') . "\n";
    
    // Tester la réponse API
    echo "\n=== Test de la réponse API ===\n";
    $controller = new \App\Http\Controllers\Api\ConsultationController();
    $response = $controller->show($consultation->id);
    $responseData = json_decode($response->getContent(), true);
    
    if ($responseData['success']) {
        echo "✅ API show fonctionne\n";
        $consultationData = $responseData['data'];
        echo "\n=== Données médicales dans la réponse API ===\n";
        echo "Glycémie: " . ($consultationData['glycemie'] ?? 'NULL') . "\n";
        echo "TDR: " . ($consultationData['tdr'] ?? 'NULL') . "\n";
        echo "Antécédents médicaux: " . ($consultationData['antecedents_medicaux'] ?? 'NULL') . "\n";
        echo "Traitement reçu: " . ($consultationData['traitement_recu'] ?? 'NULL') . "\n";
    } else {
        echo "❌ Erreur API: " . $responseData['message'] . "\n";
    }
    
    echo "\n=== Test de la liste API ===\n";
    $request = new \Illuminate\Http\Request();
    $listResponse = $controller->index($request);
    $listData = json_decode($listResponse->getContent(), true);
    
    if ($listData['success'] && isset($listData['data']['data'])) {
        echo "✅ API index fonctionne\n";
        
        // Chercher notre consultation dans la liste
        $foundConsultation = null;
        foreach ($listData['data']['data'] as $consultation) {
            if ($consultation['id'] == $savedConsultation->id) {
                $foundConsultation = $consultation;
                break;
            }
        }
        
        if ($foundConsultation) {
            echo "\n=== Données médicales dans la liste API ===\n";
            echo "Glycémie: " . ($foundConsultation['glycemie'] ?? 'NULL') . "\n";
            echo "TDR: " . ($foundConsultation['tdr'] ?? 'NULL') . "\n";
            echo "Antécédents médicaux: " . ($foundConsultation['antecedents_medicaux'] ?? 'NULL') . "\n";
            echo "Traitement reçu: " . ($foundConsultation['traitement_recu'] ?? 'NULL') . "\n";
        } else {
            echo "❌ Consultation non trouvée dans la liste\n";
        }
    } else {
        echo "❌ Erreur API index: " . $listData['message'] . "\n";
    }
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
