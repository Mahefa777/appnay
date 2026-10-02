<?php
/**
 * Vérification (avec rollback total) des écritures de soins et de la
 * synchronisation de la fiche patient quand les constantes vitales sont saisies
 * librement ("12/8", "38,5", "1 500,50" ...) : aucune donnée n'est laissée en
 * base à la fin de l'exécution.
 *
 * Utilisation : php tests/verify/care_vital_signs.php
 */
$base = dirname(__DIR__, 2);

require $base . '/vendor/autoload.php';
$app = require_once $base . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Http\Controllers\Api\AnalyseRegistreController;
use App\Http\Controllers\Api\ConsultationController;
use App\Http\Controllers\Api\TraitementController;
use App\Models\Patient;
use Illuminate\Auth\GenericUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

$today = date('Y-m-d');
$results = [];

function check(string $label, bool $ok, string $detail = ''): void
{
    global $results;
    $results[] = [$label, $ok, $detail];
    echo ($ok ? '[OK]   ' : '[FAIL] ') . $label . ($detail !== '' ? ' -> ' . $detail : '') . PHP_EOL;
}

function call(string $controllerClass, string $method, array $payload, GenericUser $user, array $extraArgs = [])
{
    $request = Request::create('/api/test', 'POST', $payload);
    $request->setUserResolver(fn () => $user);
    app()->instance('request', $request);
    Auth::setUser($user);

    try {
        $response = app($controllerClass)->{$method}($request, ...$extraArgs);
        if ($response->getStatusCode() >= 400) {
            echo '    HTTP ' . $response->getStatusCode() . ' body: '
                . json_encode($response->getData(true), JSON_UNESCAPED_UNICODE) . PHP_EOL;
        }
        return $response;
    } catch (ValidationException $e) {
        echo '    validation errors: ' . json_encode($e->errors()) . PHP_EOL;
        return null;
    }
}

$personnelRow = DB::table('personnel')->where('etablissement_id', 8)->orderBy('id')->first()
    ?? DB::table('personnel')->whereNotNull('etablissement_id')->orderBy('id')->first();
if (!$personnelRow) {
    exit("Aucun personnel avec etablissement_id - arrêt.\n");
}
$user = new GenericUser([
    'id' => $personnelRow->id,
    'etablissement_id' => $personnelRow->etablissement_id,
    'name' => 'Verification Script',
]);

$initialPatients = DB::table('patients')->count();
$initialConsultations = DB::table('consultations')->count();

DB::beginTransaction();

try {
    // ── Fiche de départ déterministe (annulée par le rollback) ──
    $patient = Patient::firstOrCreate(
        ['nom' => 'TESTPATIENT', 'prenom' => 'Verify'],
        [
            'age' => 30,
            'sexe' => 'F',
            'phone' => '0320000001',
            'address' => 'AVANT Address',
            'profession' => 'Avant Pro',
            'etablissement_id' => $personnelRow->etablissement_id,
        ]
    );
    $patient->update([
        'nom' => 'TESTPATIENT', 'prenom' => 'Verify', 'age' => 30, 'sexe' => 'F',
        'phone' => '0320000001', 'address' => 'AVANT Address', 'profession' => 'Avant Pro',
    ]);
    $pid = $patient->id;
    echo "Patient de test #{$pid} (etab #{$personnelRow->etablissement_id})" . PHP_EOL . PHP_EOL;

    $base = [
        'patient_id' => $pid,
        'nom' => 'TESTPATIENT',
        'prenom' => 'Verify',
        'age' => 30,
        'sexe' => 'F',
        'etablissement_id' => $personnelRow->etablissement_id,
    ];

    // ── 1. Consultation : corrections propagées à la fiche patient ──
    $res = call(ConsultationController::class, 'store', $base + [
        'consultation_date' => $today,
        'consultation_time' => '09:30',
        'reason' => 'Verification sync patient',
        'telephone' => '0341111111',
        'adresse' => 'APRES Address',
        'profession' => 'APRES Pro',
        'poids' => 61,
    ], $user);
    $body = $res ? $res->getData(true) : null;
    $patient->refresh();
    check('consultation: reponse 201', $res && $res->getStatusCode() === 201, $body ? json_encode($body['message'] ?? '') : 'no response');
    check('consultation: phone propage', $patient->phone === '0341111111', (string) $patient->phone);
    check('consultation: address propagee', $patient->address === 'APRES Address', (string) $patient->address);
    check('consultation: profession propagee', $patient->profession === 'APRES Pro', (string) $patient->profession);

    // ── 1b. Consultation : constantes vitales (virgule française + tension libre) ──
    $res = call(ConsultationController::class, 'store', $base + [
        'consultation_date' => $today,
        'consultation_time' => '11:15',
        'reason' => 'Verification vitales',
        'tension' => '12/8',        // colonne decimale : doit devenir NULL
        'temperature' => '38,5',    // virgule francaise : doit devenir 38.5
        'poids' => '61,5',
        'spo2' => '96',
        'fc' => '60',
    ], $user);
    $ligne = DB::table('consultations')->where('patient_id', $pid)->latest('id')->first();
    check('consultation vitales: reponse 201', $res && $res->getStatusCode() === 201, $res ? (string) $res->getStatusCode() : 'no response');
    check('consultation vitales: consultation enregistree', $ligne !== null);
    check('consultation vitales: tension 12/8 -> NULL', $ligne && $ligne->tension === null, var_export($ligne->tension ?? null, true));
    check('consultation vitales: temperature 38,5 -> 38.50', $ligne && (float) $ligne->temperature === 38.5, (string) ($ligne->temperature ?? null));
    check('consultation vitales: poids 61,5 -> 61.50', $ligne && (float) $ligne->poids === 61.5, (string) ($ligne->poids ?? null));
    check('consultation vitales: spo2 96', $ligne && (int) $ligne->spo2 === 96, (string) ($ligne->spo2 ?? null));

    // ── 1c. Consultation : mise a jour avec tension non numerique ──
    $cid = (int) ($ligne->id ?? 0);
    $res = call(ConsultationController::class, 'update', [
        'nom' => 'TESTPATIENT',
        'prenom' => 'Verify',
        'age' => 30,
        'sexe' => 'F',
        'reason' => 'Update tension libre',
        'tension' => 'normale',
        'temperature' => '39,25',
    ], $user, [$cid]);
    $ligne = DB::table('consultations')->where('id', $cid)->first();
    check('consultation update: reponse 200', $res && $res->getStatusCode() === 200, $res ? (string) $res->getStatusCode() : 'no response');
    check('consultation update: tension "normale" -> NULL', $ligne && $ligne->tension === null, var_export($ligne->tension ?? null, true));
    check('consultation update: temperature 39,25 -> 39.25', $ligne && (float) $ligne->temperature === 39.25, (string) ($ligne->temperature ?? null));

    // ── 2. Consultation : champs vides => aucune ecrasement ──
    $patient->update(['phone' => '0320000002', 'address' => 'AVANT Address 2']);
    $res = call(ConsultationController::class, 'store', $base + [
        'consultation_date' => $today,
        'consultation_time' => '10:30',
        'reason' => 'Verification no wipe',
        'telephone' => '',
        'adresse' => '',
        'profession' => '',
    ], $user);
    $patient->refresh();
    check('consultation vide: reponse 201', $res && $res->getStatusCode() === 201, $res ? (string) $res->getStatusCode() : 'no response');
    check('consultation vide: phone preserve', $patient->phone === '0320000002', (string) $patient->phone);
    check('consultation vide: address preservee', $patient->address === 'AVANT Address 2', (string) $patient->address);

    // ── 3. Traitement : corrections propagées ──
    // Constantes vitales déjà enregistrées sur la fiche (colonnes décimales)
    $patient->update(['tension' => 11.5, 'temperature' => 37.5, 'spo2' => 90]);

    $res = call(TraitementController::class, 'store', [
        'patient_id' => $pid,
        'nom' => 'TESTPATIENT',
        'prenom' => 'Verify',
        'age' => '31',
        'sexe' => 'M',
        'telephone' => '0342222222',
        'adresse' => 'TRAITE Address',
        'profession' => 'TRAITE Pro',
        'ta' => '12/8',            // non numérique : doit être ignoré, pas annuler la synchro
        'temperature' => '38,5',   // non numérique : ignoré
        'spo2' => '98',            // numérique : doit être enregistré
        'statut' => 'traitement_continue',
        'traitements' => [['medicament' => 'Paracetamol', 'date' => $today, 'qte' => 1, 'fait' => false, 'actif' => true]],
    ], $user);
    $patient->refresh();
    check('traitement: reponse 200/201', $res && in_array($res->getStatusCode(), [200, 201], true), $res ? (string) $res->getStatusCode() : 'no response');
    check('traitement: phone propage', $patient->phone === '0342222222', (string) $patient->phone);
    check('traitement: profession propagee', $patient->profession === 'TRAITE Pro', (string) $patient->profession);
    check('traitement: age propage', (string) $patient->age === '31', (string) $patient->age);
    check('traitement: tension 12/8 ignoree (valeur conservee)', (float) $patient->tension === 11.5, (string) $patient->tension);
    check('traitement: temperature 38,5 convertie et propagee', (float) $patient->temperature === 38.5, (string) $patient->temperature);
    check('traitement: spo2 numerique propage', (float) $patient->spo2 === 98.0, (string) $patient->spo2);

    $dossier = DB::table('traitements_patients')->where('patient_id', $pid)->latest('id')->first();
    check('traitement: dossier cree', $dossier !== null);
    check('traitement: ta "12/8" conserve (varchar)', $dossier && $dossier->ta === '12/8', (string) ($dossier->ta ?? null));
    check('traitement: temperature 38,5 -> 38.50', $dossier && (float) $dossier->temperature === 38.5, (string) ($dossier->temperature ?? null));
    $signe = DB::table('traitement_signes_vitaux')->where('traitement_patient_id', (int) ($dossier->id ?? 0))->latest('id')->first();
    check('traitement: historique signes vitaux temperature 38.50', $signe && (float) $signe->temperature === 38.5, (string) ($signe->temperature ?? null));

    // ── 4. Analyse : corrections propagées ──
    $res = call(AnalyseRegistreController::class, 'store', [
        'patient_id' => $pid,
        'nom' => 'TESTPATIENT',
        'prenom' => 'Verify',
        'age' => 32,
        'sexe' => 'F',
        'telephone' => '0343333333',
        'adresse' => 'ANALYSE Address',
        'date_analyse' => $today,
        'examens' => [],
    ], $user);
    $patient->refresh();
    check('analyse: reponse 201', $res && $res->getStatusCode() === 201, $res ? (string) $res->getStatusCode() : 'no response');
    check('analyse: phone propage', $patient->phone === '0343333333', (string) $patient->phone);
    check('analyse: address propagee', $patient->address === 'ANALYSE Address', (string) $patient->address);

    // ── 5. Analyse : montant saisi « a la francaise » sur la mise a jour ──
    $body = $res ? $res->getData(true) : null;
    $aid = (int) ($body['data']['id'] ?? 0);
    $res = call(AnalyseRegistreController::class, 'update', [
        'date_analyse' => $today,
        'nom' => 'TESTPATIENT',
        'prenom' => 'Verify',
        'age' => 32,
        'statut_paiement' => 'paye',
        'montant' => '1 500,50',
    ], $user, [$aid]);
    $ligne = $aid ? DB::table('analyses_registre')->where('id', $aid)->first() : null;
    check('analyse update: reponse 200', $res && $res->getStatusCode() === 200, $res ? (string) $res->getStatusCode() : 'no response');
    check('analyse update: montant 1 500,50 -> 1500.50', $ligne && (float) $ligne->montant === 1500.5, (string) ($ligne->montant ?? null));

    echo 'soins en base (avant rollback): +' . (DB::table('consultations')->count() - $initialConsultations) . ' consultations' . PHP_EOL;
} finally {
    DB::rollBack();
}

// ── Vérification que rien n'a fuité en base ──
$afterPatients = DB::table('patients')->count();
$afterConsultations = DB::table('consultations')->count();
$probe = DB::table('patients')->where('nom', 'TESTPATIENT')->where('prenom', 'Verify')->first();
check('rollback: patients intact', $afterPatients === $initialPatients, "{$initialPatients} -> {$afterPatients}");
check('rollback: consultations intactes', $afterConsultations === $initialConsultations, "{$initialConsultations} -> {$afterConsultations}");
check('rollback: aucune trace de test', $probe === null && Patient::where('phone', '0343333333')->doesntExist());

$failed = count(array_filter($results, fn ($r) => !$r[1]));
echo PHP_EOL . '=== ' . (count($results) - $failed) . '/' . count($results) . ' verifications OK ===' . PHP_EOL;
exit($failed === 0 ? 0 : 1);

