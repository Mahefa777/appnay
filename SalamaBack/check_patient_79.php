<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$patientId = 79;

echo "Checking patient $patientId...\n";

$patient = \App\Models\Patient::find($patientId);

if (!$patient) {
    echo "Patient not found\n";
    exit;
}

echo "Patient found: {$patient->nom} {$patient->prenom}\n";

// Check if patient has traitement_patients
$tps = DB::table('traitements_patients')->where('patient_id', $patientId)->get();
echo "TraitementPatients count in DB: " . $tps->count() . "\n";

if ($tps->count() > 0) {
    echo "TraitementPatients in DB:\n";
    foreach ($tps as $tp) {
        echo "  ID: {$tp->id}, statut: {$tp->statut}\n";
    }
}

// Test the model relation
$patient->load([
    'traitementPatients' => function ($query) {
        $query->orderBy('created_at', 'desc');
    },
    'traitementPatients.personnel',
]);

echo "TraitementPatients count via model: " . $patient->traitementPatients->count() . "\n";

// Test the API endpoint
echo "\nTesting API endpoint...\n";
$controller = new \App\Http\Controllers\Api\PatientController();
$response = $controller->show($patientId);
echo "Response data keys: " . implode(', ', array_keys($response->getData(true)['data'])) . "\n";
