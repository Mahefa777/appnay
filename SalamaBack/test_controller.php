<?php

require_once 'vendor/autoload.php';

use App\Http\Controllers\Api\RegistrePfController;
use Illuminate\Http\Request;

echo "Test du contrôleur RegistrePfController...\n";

try {
    // Créer une requête simulée
    $request = new Request();
    
    // Créer une instance du contrôleur
    $controller = new RegistrePfController();
    
    // Tester la méthode index
    echo "1. Test de la méthode index()...\n";
    $response = $controller->index($request);
    
    echo "   Status: " . $response->getStatusCode() . "\n";
    echo "   Content: " . $response->getContent() . "\n";
    
    echo "\n✅ Test du contrôleur réussi !\n";
    
} catch (Exception $e) {
    echo "\n❌ Erreur: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString() . "\n";
}
