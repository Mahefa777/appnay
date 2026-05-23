<?php

require_once 'vendor/autoload.php';

use App\Models\RegistrePf;
use Carbon\Carbon;

echo "Test du Registre PF...\n";

try {
    // Test 1: Vérifier si le modèle fonctionne
    echo "1. Test du modèle RegistrePf...\n";
    $count = RegistrePf::count();
    echo "   Nombre d'entrées existantes: $count\n";
    
    // Test 2: Créer une entrée test
    echo "2. Création d'une entrée test...\n";
    $testEntry = new RegistrePf();
    $testEntry->date_registre = Carbon::today();
    $testEntry->nom_et_prenom = 'MARIETTE F';
    $testEntry->age = '31 ans';
    $testEntry->add_tel_prof = 'hmdclatclampy';
    $testEntry->produit_ddr = 'DDR 2 / Tricla / cl dése';
    $testEntry->ddr_pourcent = '18/06/26';
    $testEntry->rdv = Carbon::today()->addDays(7);
    $testEntry->save();
    
    echo "   Entrée test créée avec ID: " . $testEntry->id . "\n";
    
    // Test 3: Récupérer les entrées
    echo "3. Récupération des entrées...\n";
    $entries = RegistrePf::orderBy('date_registre', 'desc')->get();
    echo "   Nombre total d'entrées: " . $entries->count() . "\n";
    
    foreach ($entries as $entry) {
        echo "   - ID: {$entry->id}, Nom: {$entry->nom_et_prenom}, Date: {$entry->date_registre}\n";
    }
    
    echo "\n✅ Tous les tests réussis !\n";
    
} catch (Exception $e) {
    echo "\n❌ Erreur: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
}
