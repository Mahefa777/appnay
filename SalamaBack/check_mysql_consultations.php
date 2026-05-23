<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== VÉRIFICATION DES CONSULTATIONS DANS MYSQL ===\n\n";

try {
    // 1. Compter toutes les consultations dans MySQL
    $totalConsultations = \App\Models\Consultation::count();
    echo "1. NOMBRE TOTAL DE CONSULTATIONS DANS MYSQL: " . $totalConsultations . "\n\n";

    if ($totalConsultations === 0) {
        echo "❌ Aucune consultation trouvée dans MySQL\n";
        echo "🔧 Le problème vient du fait qu'il n'y a aucune donnée dans MySQL\n";
        echo "💡 Solution: Créer des consultations via le frontend\n";
        return;
    }

    // 2. Lister toutes les consultations avec données médicales
    echo "2. CONSULTATIONS AVEC DONNÉES MÉDICALES:\n";
    $consultations = \App\Models\Consultation::latest()->get();
    
    foreach ($consultations as $consultation) {
        echo "\nID: " . $consultation->id . "\n";
        echo "Nom: " . $consultation->nom . " " . $consultation->prenom . "\n";
        echo "Date: " . $consultation->date . "\n";
        echo "Glycémie: " . ($consultation->glycemie ?? 'NULL') . "\n";
        echo "TDR: " . ($consultation->tdr ?? 'NULL') . "\n";
        echo "Traitement reçu: " . ($consultation->traitement_recu ?? 'NULL') . "\n";
        echo "Antécédents: " . ($consultation->antecedents_medicaux ?? 'NULL') . "\n";
        echo "---\n";
    }

    // 3. Chercher spécifiquement "Médical Test" et "Pole JEAN"
    echo "\n3. RECHERCHE DES CONSULTATIONS SPÉCIFIQUES:\n";
    $specificConsultations = \App\Models\Consultation::where(function($query) {
        $query->where('nom', 'LIKE', '%Médical%')
              ->orWhere('prenom', 'LIKE', '%Médical%')
              ->orWhere('nom', 'LIKE', '%Pole%')
              ->orWhere('prenom', 'LIKE', '%Pole%');
    })->get();
    
    if ($specificConsultations->isEmpty()) {
        echo "❌ 'Médical Test' et 'Pole JEAN' non trouvés dans MySQL\n";
        echo "💡 Ces consultations sont probablement dans une autre base ou ont été supprimées\n";
    } else {
        echo "✅ Consultations trouvées:\n";
        foreach ($specificConsultations as $consultation) {
            echo "ID: " . $consultation->id . " - " . $consultation->nom . " " . $consultation->prenom . "\n";
        }
    }

    // 4. Tester l'API avec les données MySQL
    echo "\n4. TEST DE L'API AVEC DONNÉES MYSQL:\n";
    $controller = new \App\Http\Controllers\Api\ConsultationController();
    $request = new \Illuminate\Http\Request();
    $response = $controller->index($request);
    $responseData = json_decode($response->getContent(), true);
    
    if ($responseData['success'] && isset($responseData['data']['data'])) {
        echo "✅ API fonctionne avec " . count($responseData['data']['data']) . " consultations\n";
        
        // Vérifier les champs médicaux dans la réponse API
        $firstConsultation = $responseData['data']['data'][0] ?? null;
        if ($firstConsultation) {
            echo "\nPremière consultation dans l'API:\n";
            echo "ID: " . $firstConsultation['id'] . "\n";
            echo "Glycémie: " . ($firstConsultation['glycemie'] ?? 'NULL') . "\n";
            echo "TDR: " . ($firstConsultation['tdr'] ?? 'NULL') . "\n";
            echo "Traitement reçu: " . ($firstConsultation['traitement_recu'] ?? 'NULL') . "\n";
        }
    } else {
        echo "❌ Erreur API: " . ($responseData['message'] ?? 'Unknown error') . "\n";
    }

    // 5. Créer une consultation test si nécessaire
    echo "\n5. CRÉATION D'UNE CONSULTATION TEST:\n";
    $testConsultation = new \App\Models\Consultation();
    $testConsultation->nom = 'Test';
    $testConsultation->prenom = 'MySQL';
    $testConsultation->age = 35;
    $testConsultation->sexe = 'M';
    $testConsultation->telephone = '0341234567';
    $testConsultation->motif = 'consultation_generale';
    $testConsultation->date = now();
    $testConsultation->heure = now()->format('H:i');
    $testConsultation->doctor_id = 1;
    $testConsultation->statut_paiement = 'paye';
    $testConsultation->montant = 15000;
    
    // Ajouter les champs médicaux
    $testConsultation->glycemie = '1.1 g/L';
    $testConsultation->tdr = 'negatif';
    $testConsultation->traitement_recu = 'Aucun traitement reçu';
    $testConsultation->antecedents_medicaux = 'Aucun antécédent connu';
    
    $testConsultation->save();
    
    echo "✅ Consultation test créée avec ID: " . $testConsultation->id . "\n";
    echo "   Glycémie: " . $testConsultation->glycemie . "\n";
    echo "   TDR: " . $testConsultation->tdr . "\n";
    echo "   Traitement reçu: " . $testConsultation->traitement_recu . "\n";

} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
