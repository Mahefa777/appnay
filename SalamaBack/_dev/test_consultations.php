<?php

require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Test de diagnostic des consultations ===\n\n";

try {
    // Test 1: Connexion à la base de données
    echo "1. Test de connexion à la base de données...\n";
    $consultationsCount = \App\Models\Consultation::count();
    echo "   Nombre total de consultations: $consultationsCount\n\n";

    // Test 2: Test de la requête avec relations
    echo "2. Test de la requête avec relations...\n";
    $consultations = \App\Models\Consultation::with(['patient', 'doctor'])
        ->take(1)
        ->get();
    
    echo "   Consultations récupérées: " . $consultations->count() . "\n";
    
    foreach ($consultations as $consultation) {
        echo "   - ID: {$consultation->id}\n";
        echo "     Date: {$consultation->date}\n";
        echo "     Patient ID: " . ($consultation->patient_id ?? 'null') . "\n";
        echo "     Doctor ID: " . ($consultation->doctor_id ?? 'null') . "\n";
        echo "     Patient Name: " . ($consultation->patient ? $consultation->patient->name : 'null') . "\n";
        echo "     Doctor Name: " . ($consultation->doctor ? $consultation->doctor->name : 'null') . "\n";
        echo "     Motif: " . ($consultation->motif ?? 'null') . "\n";
        break; // Just one consultation for testing
    }
    echo "\n";

    // Test 3: Test de la pagination
    echo "3. Test de la pagination...\n";
    $paginated = \App\Models\Consultation::with(['patient', 'doctor'])
        ->paginate(10, ['*'], 'page', 1);
    
    echo "   Pagination - Current: " . $paginated->currentPage() . "\n";
    echo "   Pagination - Total: " . $paginated->total() . "\n";
    echo "   Pagination - Last Page: " . $paginated->lastPage() . "\n";
    echo "   Pagination - Data Count: " . $paginated->count() . "\n\n";

    // Test 4: Test du format de réponse JSON
    echo "4. Test du format de réponse JSON...\n";
    $response = [
        'success' => true,
        'data' => $paginated,
        'message' => 'Consultations récupérées avec succès'
    ];
    
    echo "   Format de réponse correct\n\n";

    // Test 5: Test des filtres
    echo "5. Test des filtres...\n";
    $query = \App\Models\Consultation::with(['patient', 'doctor']);
    
    // Simuler les filtres du frontend
    $request = new \Illuminate\Http\Request([
        'page' => 1,
        'limit' => 10,
        'search' => '',
        'statut' => '',
        'statut_paiement' => ''
    ]);
    
    // Filtrage par statut_paiement
    $statutPaiement = $request->filled('statut_paiement') ? $request->get('statut_paiement')
        : ($request->filled('statut') ? $request->get('statut') : null);
    if ($statutPaiement) {
        $query->where('statut_paiement', $statutPaiement);
    }
    
    $filtered = $query->paginate(10, ['*'], 'page', 1);
    echo "   Filtres appliqués - Résultats: " . $filtered->count() . "\n\n";

    echo "=== Tous les tests passés avec succès ===\n";

} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
    echo "Trace:\n" . $e->getTraceAsString() . "\n";
}
