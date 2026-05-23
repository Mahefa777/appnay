<?php

require_once 'vendor/autoload.php';

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

// Bootstrap Laravel
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "Test des endpoints API Registre PF...\n\n";

try {
    // Test 1: Endpoint principal
    echo "1. Test GET /api/registre-pf\n";
    $request = Request::create('/api/registre-pf', 'GET');
    $response = $app->handle($request);
    
    echo "   Status: " . $response->getStatusCode() . "\n";
    echo "   Content: " . $response->getContent() . "\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

try {
    // Test 2: Endpoint statistiques
    echo "2. Test GET /api/registre-pf/statistiques\n";
    $request = Request::create('/api/registre-pf/statistiques', 'GET');
    $response = $app->handle($request);
    
    echo "   Status: " . $response->getStatusCode() . "\n";
    echo "   Content: " . $response->getContent() . "\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

try {
    // Test 3: Endpoint alertes
    echo "3. Test GET /api/registre-pf/alertes\n";
    $request = Request::create('/api/registre-pf/alertes', 'GET');
    $response = $app->handle($request);
    
    echo "   Status: " . $response->getStatusCode() . "\n";
    echo "   Content: " . $response->getContent() . "\n\n";
    
} catch (Exception $e) {
    echo "   ❌ Erreur: " . $e->getMessage() . "\n";
    echo "   Fichier: " . $e->getFile() . "\n";
    echo "   Ligne: " . $e->getLine() . "\n\n";
}

echo "✅ Tests terminés !\n";
