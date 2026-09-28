<?php
/**
 * Vérification (rollback total) du payload envoyé par AnalyseRegistreModal :
 * prescription (médecin, renseignement clinique, discipline), examens multiples
 * avec résultats détaillés, conclusion/signataire, montant et statut de paiement.
 * Aucune donnée n'est laissée en base à la fin de l'exécution.
 *
 * Utilisation : php tests/verify/analyse_examens_payload.php
 */
$base = dirname(__DIR__, 2);

require $base . '/vendor/autoload.php';
$app = require_once $base . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Http\Controllers\Api\AnalyseRegistreController;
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

function call(string $method, array $payload, GenericUser $user, array $extraArgs = [])
{
    $request = Request::create('/api/analyses-registre', 'POST', $payload);
    $request->setUserResolver(fn () => $user);
    app()->instance('request', $request);
    Auth::setUser($user);

    try {
        $response = app(AnalyseRegistreController::class)->{$method}($request, ...$extraArgs);
        if ($response->getStatusCode() >= 400) {
            echo '    HTTP ' . $response->getStatusCode() . ' body: '
                . json_encode($response->getData(true), JSON_UNESCAPED_UNICODE) . PHP_EOL;
        }
        return $response;
    } catch (ValidationException $e) {
        echo '    validation errors: ' . json_encode($e->errors(), JSON_UNESCAPED_UNICODE) . PHP_EOL;
        return null;
    }
}

$personnelRow = DB::table('personnel')->whereNotNull('etablissement_id')->orderBy('id')->first();
if (!$personnelRow) {
    exit("Aucun personnel avec etablissement_id - arrêt.\n");
}
$user = new GenericUser([
    'id' => $personnelRow->id,
    'etablissement_id' => $personnelRow->etablissement_id,
    'name' => 'Verification Script',
]);

$initialAnalyses = DB::table('analyses_registre')->count();
$initialExamens  = DB::table('analyses_registre_examens')->count();

$resultatFrottis = "Secrétion vaginale\nCouleur : blanchâtre\nAspect : caillebottée\n\nAprès culture\nCandida albicans (+++)";

$payloadModal = [
    'date_analyse'          => $today,
    'nom'                   => 'TESTANALYSE',
    'prenom'                => 'Payload',
    'age'                   => 28,
    'sexe'                  => 'F',
    'adresse'               => 'Lot IVB 24',
    'telephone'             => '0347848826',
    'montant'               => '25000',
    'statut_paiement'       => 'recu',
    'medecin_prescripteur'  => 'Dr RAKOTOZAFY Morin',
    'renseignement_clinique'=> 'Leucorrées',
    'type_analyse'          => 'MICROBIOLOGIE',
    'technicien'            => 'TECHNICIEN SUPERIEUR EN BIOLOGIE MEDICALE',
    'conclusion'            => 'Candidose vulvovaginale',
    'examens'               => [
        ['nom_examen' => 'FROTTIS VULVAIRE', 'resultat' => $resultatFrottis],
        ['nom_examen' => 'ECBU', 'resultat' => 'Absence de germe'],
    ],
];

DB::beginTransaction();

try {
    // ── 1. Création depuis le modal (payload complet) ──
    $res = call('store', $payloadModal, $user);
    $body = $res ? $res->getData(true) : null;
    $aid  = $body['data']['id'] ?? null;

    check('store: reponse 201', $res && $res->getStatusCode() === 201, $res ? (string) $res->getStatusCode() : 'no response');
    check('store: identifiant renvoye', !empty($aid));

    $ligne = $aid ? DB::table('analyses_registre')->where('id', $aid)->first() : null;
    check('store: medecin_prescripteur enregistre', ($ligne->medecin_prescripteur ?? null) === 'Dr RAKOTOZAFY Morin', (string) ($ligne->medecin_prescripteur ?? null));
    check('store: renseignement_clinique enregistre', ($ligne->renseignement_clinique ?? null) === 'Leucorrées', (string) ($ligne->renseignement_clinique ?? null));
    check('store: type_analyse enregistre', ($ligne->type_analyse ?? null) === 'MICROBIOLOGIE', (string) ($ligne->type_analyse ?? null));
    check('store: technicien enregistre', ($ligne->technicien ?? null) === 'TECHNICIEN SUPERIEUR EN BIOLOGIE MEDICALE', (string) ($ligne->technicien ?? null));
    check('store: conclusion enregistree', ($ligne->conclusion ?? null) === 'Candidose vulvovaginale', (string) ($ligne->conclusion ?? null));
    check('store: montant du formulaire conserve', $ligne && (float) $ligne->montant === 25000.0, (string) ($ligne->montant ?? null));
    check('store: statut_paiement du formulaire conserve', ($ligne->statut_paiement ?? null) === 'recu', (string) ($ligne->statut_paiement ?? null));

    // ── 2. Examens multiples + résultats détaillés ──
    $examens = $aid
        ? DB::table('analyses_registre_examens')->where('analyse_registre_id', $aid)->orderBy('id')->get()
        : collect();

    check('store: 2 examens enregistres', $examens->count() === 2, (string) $examens->count());
    check('store: examen 1 = FROTTIS VULVAIRE', ($examens[0]->nom_examen ?? null) === 'FROTTIS VULVAIRE', (string) ($examens[0]->nom_examen ?? null));
    check('store: examen 2 = ECBU', ($examens[1]->nom_examen ?? null) === 'ECBU', (string) ($examens[1]->nom_examen ?? null));
    check('store: resultat multiligne preserve', ($examens[0]->resultat ?? null) === $resultatFrottis, 'len=' . strlen((string) ($examens[0]->resultat ?? null)));
    check('store: reponse API contient les examens', isset($body['data']['examens']) && count($body['data']['examens']) === 2, isset($body['data']['examens']) ? (string) count($body['data']['examens']) : 'absent');


    // ── 3. Modification depuis le modal (1 seul examen + nouveau statut) ──
    $res = call('update', [
        'date_analyse'    => $today,
        'nom'             => 'TESTANALYSE',
        'prenom'          => 'Payload',
        'statut_paiement' => 'paye',
        'montant'         => '18000',
        'conclusion'      => 'Conclusion revisee',
        'examens'         => [
            ['nom_examen' => 'NFS', 'resultat' => 'HB 12 g/dL'],
        ],
    ], $user, [$aid]);

    check('update: reponse 200', $res && $res->getStatusCode() === 200, $res ? (string) $res->getStatusCode() : 'no response');

    $ligneApres = $aid ? DB::table('analyses_registre')->where('id', $aid)->first() : null;
    // update() soft-supprime les anciens examens puis recrée les nouveaux :
    // on ne compte ici que les examens visibles par l'API (deleted_at NULL).
    $examensApres = $aid ? DB::table('analyses_registre_examens')->where('analyse_registre_id', $aid)->whereNull('deleted_at')->get() : collect();
    $examensHistorique = $aid ? DB::table('analyses_registre_examens')->where('analyse_registre_id', $aid)->whereNotNull('deleted_at')->count() : 0;

    check('update: examens resynchronises (1 seul visible)', $examensApres->count() === 1 && ($examensApres[0]->nom_examen ?? null) === 'NFS', (string) $examensApres->count());
    echo '     (examens soft-supprimes conserves en historique : ' . $examensHistorique . ')' . PHP_EOL;
    check('update: conclusion modifiee', ($ligneApres->conclusion ?? null) === 'Conclusion revisee', (string) ($ligneApres->conclusion ?? null));
    check('update: montant 18000 conserve', $ligneApres && (float) $ligneApres->montant === 18000.0, (string) ($ligneApres->montant ?? null));
    check('update: statut paye conserve', ($ligneApres->statut_paiement ?? null) === 'paye', (string) ($ligneApres->statut_paiement ?? null));

    // ── 4. Valeurs par defaut quand le formulaire ne les envoie pas ──
    $res = call('store', [
        'date_analyse' => $today,
        'nom'          => 'TESTANALYSE',
        'prenom'       => 'Defauts',
    ], $user);
    $bodyDefauts = $res ? $res->getData(true) : null;
    $ligneDefauts = !empty($bodyDefauts['data']['id'])
        ? DB::table('analyses_registre')->where('id', $bodyDefauts['data']['id'])->first()
        : null;

    check('defauts: statut non_paye applique', ($ligneDefauts->statut_paiement ?? null) === 'non_paye', (string) ($ligneDefauts->statut_paiement ?? null));
    check('defauts: montant 0 applique', $ligneDefauts && (float) $ligneDefauts->montant === 0.0, (string) ($ligneDefauts->montant ?? null));
} finally {
    DB::rollBack();
}

// ── Vérification que rien n'a fuité en base ──
$afterAnalyses = DB::table('analyses_registre')->count();
$afterExamens  = DB::table('analyses_registre_examens')->count();
$trace = DB::table('analyses_registre')->where('nom', 'TESTANALYSE')->first();

check('rollback: analyses intactes', $afterAnalyses === $initialAnalyses, "{$initialAnalyses} -> {$afterAnalyses}");
check('rollback: examens intacts', $afterExamens === $initialExamens, "{$initialExamens} -> {$afterExamens}");
check('rollback: aucune trace de test', $trace === null);

$failed = count(array_filter($results, fn ($r) => !$r[1]));
echo PHP_EOL . '=== ' . (count($results) - $failed) . '/' . count($results) . ' verifications OK ===' . PHP_EOL;
exit($failed === 0 ? 0 : 1);

