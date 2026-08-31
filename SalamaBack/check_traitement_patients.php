<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "Checking traitement_patients table...\n";
$count = DB::table('traitements_patients')->count();
echo "Total records: $count\n";

if ($count > 0) {
    $sample = DB::table('traitements_patients')->first();
    echo "Sample record:\n";
    echo "ID: {$sample->id}\n";
    echo "patient_id: {$sample->patient_id}\n";
    echo "statut: {$sample->statut}\n";
    echo "created_at: {$sample->created_at}\n";
    
    // Check if patient exists
    $patient = DB::table('patients')->where('id', $sample->patient_id)->first();
    echo "Patient exists: " . ($patient ? 'yes' : 'no') . "\n";
    
    // Check if personnel exists
    if ($sample->personnel_id) {
        $personnel = DB::table('personnel')->where('id', $sample->personnel_id)->first();
        echo "Personnel exists: " . ($personnel ? 'yes' : 'no') . "\n";
    }
} else {
    echo "No records found in traitement_patients table\n";
}
