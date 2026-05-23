<?php

// Test simple pour vérifier si le modèle RegistrePf fonctionne
echo "Test du modèle RegistrePf...\n";

try {
    require_once 'vendor/autoload.php';
    $app = require_once 'bootstrap/app.php';
    $kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
    $kernel->bootstrap();
    
    // Test simple count
    $count = \App\Models\RegistrePf::count();
    echo "Nombre d'entrées: $count\n";
    
    // Test simple where
    $today = \App\Models\RegistrePf::whereDate('created_at', \Carbon\Carbon::today())->count();
    echo "Entrées aujourd'hui: $today\n";
    
    // Test RDV
    $rdvToday = \App\Models\RegistrePf::whereNotNull('rdv')->whereDate('rdv', \Carbon\Carbon::today())->count();
    echo "RDV aujourd'hui: $rdvToday\n";
    
    echo "✅ Tests modèle réussis\n";
    
} catch (\Exception $e) {
    echo "❌ Erreur: " . $e->getMessage() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString() . "\n";
}

echo "\nTest terminé.\n";
