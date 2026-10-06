<?php
// Verification finale de l'etat des donnees apres audit (lecture seule).
$marques = ['QA2610%', 'QANAV%'];

$q = App\Models\Patient::where('etablissement_id', 9)
    ->whereNull('deleted_at')
    ->where(function ($x) use ($marques) {
        foreach ($marques as $m) {
            $x->orWhere('nom', 'like', $m)->orWhere('prenom', 'like', $m);
        }
    })
    ->count();

echo json_encode([
    'patients_qa_restants'   => App\Models\Patient::where('etablissement_id', 9)->whereNull('deleted_at')->count(),
    'patients_crees_par_audit' => $q,
    'patients_autres_etab'   => App\Models\Patient::where('etablissement_id', '!=', 9)->whereNull('deleted_at')->count(),
    'rdv_qa'                 => App\Models\Rdv::where('etablissement_id', 9)->whereNull('deleted_at')->count(),
], JSON_PRETTY_PRINT) . PHP_EOL;