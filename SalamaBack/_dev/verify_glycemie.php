<?php

/**
 * Vérification du même défaut que « tension », appliqué à la glycémie :
 * `glycemie` figure encore dans les colonnes « numériques » du trait
 * (CleansPatientAttributes), donc une saisie avec unité (« 1,20 g/L »)
 * devrait finir à null alors que la colonne est du texte.
 * Ce script ne modifie que des lignes qu'il supprime ensuite.
 */

require __DIR__ . '/../vendor/autoload.php';
$app = require __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Http\Controllers\Concerns\CleansPatientAttributes;
use App\Models\Consultation;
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

echo "=== 1. Type des colonnes ===\n";
foreach ([['consultations', 'glycemie'], ['patients', 'glycemie']] as [$table, $column]) {
    $row = DB::selectOne(
        'SELECT DATA_TYPE FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
        [$table, $column]
    );
    printf("%-24s type=%s\n", "{$table}.{$column}", $row ? $row->DATA_TYPE : 'COLONNE ABSENTE');
}

echo "\n=== 2. Nettoyage appliqué par le trait ===\n";
var_export($cleaner->patient(['glycemie' => '1,20 g/L', 'tension' => '12/8']));
echo "\n";
var_export($cleaner->care(['glycemie' => '1,20 g/L', 'temperature' => '38,5 °C', 'poids' => '70 kg']));
echo "\n";

echo "\n=== 3. Aller-retour en base (consultation, via le trait) ===\n";
$suffix = 'GLY-' . time();
$attributes = $cleaner->care([
    'etablissement_id'  => 1,
    'date'              => now()->toDateString(),
    'heure'             => now()->format('H:i:s'),
    'nom'               => 'Rakoto',
    'prenom'            => $suffix,
    'age'               => 40,
    'sexe'              => 'M',
    'glycemie'          => '1,20 g/L',
    'temperature'       => '38,5 °C',
    'motif'             => 'consultation_generale',
    'type_consultation' => 'consultation_generale',
    'statut'            => 'en_attente',
]);
$consultation = Consultation::create($attributes);
printf(
    "glycémie « 1,20 g/L » -> %s | température « 38,5 °C » -> %s\n",
    var_export(Consultation::find($consultation->id)->glycemie, true),
    var_export(Consultation::find($consultation->id)->temperature, true)
);

DB::table('consultations')->where('id', $consultation->id)->delete();