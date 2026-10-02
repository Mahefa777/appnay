<?php

use App\Services\StandardServiceCatalog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Tarifs de référence et montants automatiques.
 *
 * 1. Installe le catalogue standard de référence (`etablissement_id` NULL) :
 *    c'est le repli utilisé quand un établissement n'a pas encore configuré
 *    ses propres tarifs. Sans lui, la résolution de tarif renvoyait « introuvable »
 *    et les prestations étaient enregistrées avec un montant de 0.
 * 2. Ajoute à chaque établissement les tarifs standard qui lui manquent
 *    (notamment SOIN-JOUR / SOIN-TRAIT, utilisés par les dossiers de traitement).
 *
 * Les tarifs déjà définis ne sont jamais écrasés.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('services')) {
            return;
        }

        foreach (StandardServiceCatalog::liste() as $item) {
            // Catalogue de référence, partagé
            $this->inserer([
                'etablissement_id' => null,
                'code' => $item['code'],
            ], $item);

            // Tarif propre à chaque établissement
            foreach (DB::table('etablissements')->pluck('id') as $etablissementId) {
                $this->inserer([
                    'etablissement_id' => $etablissementId,
                    'code' => $item['code'],
                ], $item);
            }
        }
    }

    public function down(): void
    {
        if (!Schema::hasTable('services')) {
            return;
        }

        // On ne retire que le catalogue de référence : les tarifs propres aux
        // établissements ont pu être personnalisés depuis.
        DB::table('services')->whereNull('etablissement_id')->delete();
    }

    /** Insertion idempotente : n'écrase jamais un tarif existant. */
    private function inserer(array $cle, array $item): void
    {
        // Le test d'existence doit porter sur CET établissement : sans cette
        // restriction, le tarif d'un autre établissement faisait croire que le
        // sien existait déjà (et aucun catalogue n'était créé).
        $existe = DB::table('services')
            ->where('code', $cle['code'])
            ->where(function ($q) use ($cle) {
                if ($cle['etablissement_id'] === null) {
                    $q->whereNull('etablissement_id');
                } else {
                    $q->where('etablissement_id', $cle['etablissement_id']);
                }
            })
            ->exists();

        if ($existe) {
            return;
        }

        DB::table('services')->insert(array_merge($item, [
            'etablissement_id' => $cle['etablissement_id'],
            'is_active' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]));
    }
};