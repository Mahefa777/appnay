<?php
// Nettoyage des donnees de test creees pendant l'audit 2026-10-04.
// Limite strictement a l'etablissement de test QA (id=9) et aux ids crees.
// Aucune donnee reelle n'est touchee.

$ids = [296, 297, 298, 299, 300];

$nb = App\Models\Patient::whereIn('id', $ids)
    ->where('etablissement_id', 9)
    ->whereNull('deleted_at')
    ->count();

echo "Patients QA a supprimer : {$nb}" . PHP_EOL;

$n = App\Models\Patient::whereIn('id', $ids)
    ->where('etablissement_id', 9)
    ->whereNull('deleted_at')
    ->get();

foreach ($n as $p) {
    echo "  supprime #{$p->id} {$p->nom} {$p->prenom}" . PHP_EOL;
    $p->delete();
}

$restants = App\Models\Patient::whereIn('id', $ids)
    ->where('etablissement_id', 9)
    ->whereNull('deleted_at')
    ->count();

echo "Restants apres nettoyage : {$restants}" . PHP_EOL;

// Controle : les autres etablissements n'ont pas ete toches
echo "Patients autres etab : "
    . App\Models\Patient::where('etablissement_id', '!=', 9)->whereNull('deleted_at')->count()
    . PHP_EOL;