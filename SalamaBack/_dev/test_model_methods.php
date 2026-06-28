<?php

require_once 'vendor/autoload.php';

// Bootstrap Laravel
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\RegistrePf;

echo "Test des méthodes du modèle RegistrePf...\n\n";

try {
    // Test 1: getRdvsAvenir
    echo "1. Test getRdvsAvenir(7)...\n";
    $rdvsAvenir = RegistrePf::getRdvsAvenir(7);
    echo "   Nombre de RDV à venir: " . $rdvsAvenir->count() . "\n";
    echo "   ✅ getRdvsAvenir fonctionne\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur getRdvsAvenir: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

try {
    // Test 2: getRdvsEnRetard
    echo "2. Test getRdvsEnRetard()...\n";
    $rdvsEnRetard = RegistrePf::getRdvsEnRetard();
    echo "   Nombre de RDV en retard: " . $rdvsEnRetard->count() . "\n";
    echo "   ✅ getRdvsEnRetard fonctionne\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur getRdvsEnRetard: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

try {
    // Test 3: Requête simple
    echo "3. Test requête simple...\n";
    $total = RegistrePf::count();
    echo "   Nombre total d'entrées: $total\n";
    echo "   ✅ Requête simple fonctionne\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur requête simple: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

echo "✅ Tests terminés !\n";
