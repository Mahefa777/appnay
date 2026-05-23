<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Création d'une consultation test avec les nouveaux champs ===\n\n";

try {
    $consultation = new \App\Models\Consultation();
    $consultation->date = now();
    $consultation->heure = now()->format('H:i');
    $consultation->motif = 'consultation_generale';
    $consultation->glycemie = '1.2 g/L';
    $consultation->tdr = 'positif';
    $consultation->antecedents_medicaux = 'Diabète type 2, hypertension';
    $consultation->traitement_recu = 'Metformine 500mg 2x/jour';
    $consultation->doctor_id = 1;
    $consultation->statut_paiement = 'paye';
    $consultation->montant = 15000;
    $consultation->nom = 'Test';
    $consultation->prenom = 'Patient';
    $consultation->age = 45;
    $consultation->sexe = 'M';
    $consultation->telephone = '0341234567';
    $consultation->save();
    
    echo "✅ Consultation test créée avec ID: " . $consultation->id . "\n";
    
    // Vérifier que les données sont bien sauvegardées
    $savedConsultation = \App\Models\Consultation::find($consultation->id);
    echo "\n=== Vérification des données sauvegardées ===\n";
    echo "ID: " . $savedConsultation->id . "\n";
    echo "Glycémie: " . $savedConsultation->glycemie . "\n";
    echo "TDR: " . $savedConsultation->tdr . "\n";
    echo "Antécédents médicaux: " . $savedConsultation->antecedents_medicaux . "\n";
    echo "Traitement reçu: " . $savedConsultation->traitement_recu . "\n";
    
    // Tester la réponse API
    echo "\n=== Test de la réponse API ===\n";
    $response = \App\Http\Controllers\Api\ConsultationController::show($consultation->id);
    echo "Statut API: " . $response->getStatusCode() . "\n";
    
} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
