<?php

/**
 * Vérification du correctif « tension » (saisie libre type « 12/8 »).
 *  1. le trait ne nettoie plus la tension (elle n'est plus réduite à null) ;
 *  2. les colonnes concernées sont bien des VARCHAR ;
 *  3. un aller-retour patient + consultation conserve la valeur saisie.
 *
 * Les enregistrements créés sont supprimés à la fin.
 */

require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Http\Controllers\Concerns\CleansPatientAttributes;
use App\Models\Consultation;
use App\Models\Patient;
use Illuminate\Support\Facades\DB;

$cleaner = new class {
    use CleansPatientAttributes;

    public function patient(array $a): array
    {
        return $this->cleanPatientAttributes($a);
    }

    public function care(array $a): array
    {
        return $this->normalizeNumericAttributes($a);
    }
};

$ok = true;
$check = function (string $label, $expected, $actual) use (&$ok): void {
    $pass = $expected === $actual;
    $ok = $ok && $pass;
    printf("%-52s %s (attendu=%s obtenu=%s)\n", $label, $pass ? 'OK  ' : 'FAIL', var_export($expected, true), var_export($actual, true));
};

echo "=== 1. Nettoyage des attributs ===\n";
$patientAttrs = $cleaner->patient([
    'tension'     => '12/8',
    'temperature' => '38,5',
    'spo2'        => '98',
    'age'         => '32 ans',
]);
$check('cleanPatientAttributes conserve "12/8"', '12/8', $patientAttrs['tension'] ?? null);
$check('cleanPatientAttributes convertit "38,5"', 38.5, $patientAttrs['temperature'] ?? null);
$check('cleanPatientAttributes convertit "32 ans"', 32, $patientAttrs['age'] ?? null);

$careAttrs = $cleaner->care([
    'tension' => '120/80',
    'poids'   => '',
    'fc'      => '70',
]);
$check('normalizeNumericAttributes conserve "120/80"', '120/80', $careAttrs['tension'] ?? null);
$check('normalizeNumericAttributes vide "poids"', null, $careAttrs['poids'] ?? null);
$check('normalizeNumericAttributes convertit "70"', 70, $careAttrs['fc'] ?? null);

echo "\n=== 2. Type des colonnes ===\n";
foreach ([['patients', 'tension'], ['consultations', 'tension']] as [$table, $column]) {
    $row = DB::selectOne(
        'SELECT DATA_TYPE FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
        [$table, $column]
    );
    $type = strtolower((string) ($row->DATA_TYPE ?? ''));
    $check("{$table}.{$column} est varchar", 'varchar', $type);
}

echo "\n=== 3. Aller-retour en base ===\n";
$suffix = 'QA-' . time();

$patient = Patient::create([
    'nom'              => 'QA Tension',
    'prenom'           => $suffix,
    'sexe'             => 'F',
    'age'              => 40,
    'etablissement_id' => 1,
    'tension'          => '12/8',
]);
$check('patients.tension après création', '12/8', Patient::find($patient->id)->tension);

$consultation = Consultation::create([
    'etablissement_id'  => 1,
    'patient_id'        => $patient->id,
    'date'              => now()->toDateString(),
    'heure'             => now()->format('H:i:s'),
    'nom'               => 'QA Tension',
    'prenom'            => $suffix,
    'age'               => 40,
    'sexe'              => 'F',
    'tension'           => '11,5/7',
    'motif'             => 'consultation_generale',
    'type_consultation' => 'consultation_generale',
    'statut'            => 'en_attente',
    'statut_paiement'   => 'impaye',
]);
$check('consultations.tension après création', '11,5/7', Consultation::find($consultation->id)->tension);

// Mise à jour via le même chemin que la synchronisation de la fiche patient.
$patient->update($cleaner->patient(['tension' => '14/9', 'temperature' => '37,2']));
$check('patients.tension après mise à jour', '14/9', Patient::find($patient->id)->tension);

DB::table('consultations')->where('id', $consultation->id)->delete();
DB::table('patients')->where('id', $patient->id)->delete();

echo "\n" . ($ok ? ">>> TOUTES LES VERIFICATIONS PASSENT\n" : ">>> DES VERIFICATIONS ECHOUENT\n");
exit($ok ? 0 : 1);
