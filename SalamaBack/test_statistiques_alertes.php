<?php

// Test des méthodes statistiques et alertes
require_once 'vendor/autoload.php';

// Bootstrap Laravel
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\RegistrePf;

echo "Test des méthodes statistiques et alertes...\n\n";

try {
    // Test 1: Comptage simple
    echo "1. Test comptage simple...\n";
    $total = RegistrePf::count();
    echo "   Nombre total d'entrées: $total\n";
    echo "   ✅ Comptage simple fonctionne\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur comptage simple: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

try {
    // Test 2: getRdvsAvenir
    echo "2. Test getRdvsAvenir(7)...\n";
    $rdvsAvenir = RegistrePf::getRdvsAvenir(7);
    echo "   Nombre de RDV à venir: " . $rdvsAvenir->count() . "\n";
    echo "   ✅ getRdvsAvenir fonctionne\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur getRdvsAvenir: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

try {
    // Test 3: getRdvsEnRetard
    echo "3. Test getRdvsEnRetard()...\n";
    $rdvsEnRetard = RegistrePf::getRdvsEnRetard();
    echo "   Nombre de RDV en retard: " . $rdvsEnRetard->count() . "\n";
    echo "   ✅ getRdvsEnRetard fonctionne\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur getRdvsEnRetard: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

try {
    // Test 4: Requête avec whereNotNull
    echo "4. Test requête whereNotNull('rdv')...\n";
    $rdvNotNull = RegistrePf::whereNotNull('rdv')->get();
    echo "   Nombre d'entrées avec RDV non nul: " . $rdvNotNull->count() . "\n";
    echo "   ✅ whereNotNull fonctionne\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur whereNotNull: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

echo "✅ Tests terminés !\n";
