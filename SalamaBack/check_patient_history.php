<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$patientId = 17; // From the sample record

echo "Checking patient $patientId history...\n";

$patient = \App\Models\Patient::with([
    'consultations' => function ($query) {
        $query->orderBy('date', 'desc');
    },
    'consultations.createdBy',
    'analyses' => function ($query) {
        $query->orderBy('date_analyse', 'desc');
    },
    'analyses.createdBy',
    'traitementPatients' => function ($query) {
        $query->orderBy('created_at', 'desc');
    },
    'traitementPatients.personnel',
])->find($patientId);

if (!$patient) {
    echo "Patient not found\n";
    exit;
}

echo "Patient found: {$patient->nom} {$patient->prenom}\n";
echo "Consultations count: " . $patient->consultations->count() . "\n";
echo "Analyses count: " . $patient->analyses->count() . "\n";
echo "TraitementPatients count: " . $patient->traitementPatients->count() . "\n";

if ($patient->traitementPatients->count() > 0) {
    echo "\nTraitementPatients:\n";
    foreach ($patient->traitementPatients as $tp) {
        echo "  ID: {$tp->id}, statut: {$tp->statut}, created_at: {$tp->created_at}\n";
        if ($tp->personnel) {
            echo "    Personnel: {$tp->personnel->nom_complet}\n";
        }
    }
}

echo "\nJSON output (traitementPatients):\n";
echo json_encode($patient->traitementPatients->toArray(), JSON_PRETTY_PRINT);
