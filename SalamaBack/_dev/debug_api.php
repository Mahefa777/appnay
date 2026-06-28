<?php

// Test direct de l'API avec les mêmes paramètres que le frontend
require_once __DIR__ . '/vendor/autoload.php';

// Boot Laravel
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Test API Consultations ===\n\n";

try {
    // Simuler la requête du frontend
    $request = new \Illuminate\Http\Request([
        'page' => 1,
        'limit' => 10,
        'search' => '',
        'statut' => '',
        'statut_paiement' => ''
    ]);

    echo "Paramètres de la requête:\n";
    echo "  page: " . $request->get('page') . "\n";
    echo "  limit: " . $request->get('limit') . "\n";
    echo "  search: '" . $request->get('search') . "'\n";
    echo "  statut: '" . $request->get('statut') . "'\n";
    echo "  statut_paiement: '" . $request->get('statut_paiement') . "'\n\n";

    // Exécuter la même logique que le contrôleur
    $query = \App\Models\Consultation::with(['patient', 'doctor']);

    // Filtrage par patient
    if ($request->filled('patient_id')) {
        $query->where('patient_id', $request->get('patient_id'));
        echo "  Filtre patient_id appliqué\n";
    }

    // Filtrage par médecin
    if ($request->filled('doctor_id')) {
        $query->where('doctor_id', $request->get('doctor_id'));
        echo "  Filtre doctor_id appliqué\n";
    }

    // Filtrage par date
    if ($request->filled('date_from')) {
        $query->whereDate('date', '>=', $request->get('date_from'));
        echo "  Filtre date_from appliqué\n";
    }
    if ($request->filled('date_to')) {
        $query->whereDate('date', '<=', $request->get('date_to'));
        echo "  Filtre date_to appliqué\n";
    }
    if ($request->filled('date')) {
        $query->whereDate('date', $request->get('date'));
        echo "  Filtre date appliqué\n";
    }

    // Filtrage par statut_paiement
    $statutPaiement = $request->filled('statut_paiement') ? $request->get('statut_paiement')
        : ($request->filled('statut') ? $request->get('statut') : null);
    if ($statutPaiement) {
        $query->where('statut_paiement', $statutPaiement);
        echo "  Filtre statut_paiement appliqué: $statutPaiement\n";
    }

    // Filtrage par type
    if ($request->filled('type')) {
        $query->where('type', $request->get('type'));
        echo "  Filtre type appliqué\n";
    }

    // Recherche
    $search = $request->get('search');
    if ($search !== null && $search !== '') {
        $query->where(function ($q) use ($search) {
            $q->where('motif', 'LIKE', "%{$search}%")
              ->orWhere('diagnostic', 'LIKE', "%{$search}%")
              ->orWhere('traitement', 'LIKE', "%{$search}%")
              ->orWhere('symptomes', 'LIKE', "%{$search}%")
              ->orWhere('nom', 'LIKE', "%{$search}%")
              ->orWhere('prenom', 'LIKE', "%{$search}%")
              ->orWhere('telephone', 'LIKE', "%{$search}%");
        });
        echo "  Recherche appliquée: '$search'\n";
    }

    // Tri
    $sortBy = $request->get('sort_by', 'date');
    $sortOrder = $request->get('sort_order', 'desc');
    if (in_array($sortBy, ['date', 'heure', 'created_at'])) {
        $query->orderBy($sortBy, $sortOrder);
        echo "  Tri appliqué: $sortBy $sortOrder\n";
    }

    // Pagination
    $perPage = $request->get('limit', $request->get('per_page', 15));
    $page = $request->get('page', 1);
    $consultations = $query->paginate($perPage, ['*'], 'page', $page);

    echo "  Pagination: $perPage par page, page $page\n\n";

    // Créer la réponse JSON comme le contrôleur
    $response = [
        'success' => true,
        'data' => $consultations,
        'message' => 'Consultations récupérées avec succès'
    ];

    echo "Structure de la réponse:\n";
    echo "  success: " . ($response['success'] ? 'true' : 'false') . "\n";
    echo "  message: " . $response['message'] . "\n";
    echo "  data type: " . gettype($response['data']) . "\n";
    
    if ($response['data'] instanceof \Illuminate\Pagination\LengthAwarePaginator) {
        echo "  data.total: " . $response['data']->total() . "\n";
        echo "  data.current_page: " . $response['data']->currentPage() . "\n";
        echo "  data.last_page: " . $response['data']->lastPage() . "\n";
        echo "  data.count: " . $response['data']->count() . "\n";
        echo "  data.data type: " . gettype($response['data']->items()) . "\n";
        echo "  data.data count: " . count($response['data']->items()) . "\n";
    }

    echo "\n=== Test réussi ===\n";

} catch (\Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
    echo "Fichier: " . $e->getFile() . "\n";
    echo "Ligne: " . $e->getLine() . "\n";
    echo "Trace:\n" . $e->getTraceAsString() . "\n";
}
