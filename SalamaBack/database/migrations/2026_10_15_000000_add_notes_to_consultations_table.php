<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Le champ « notes cliniques » saisi par le médecin (formulaires de
 * consultation) était accepté par la validation et stocké via un mutateur
 * vers la colonne `hdm` (Histoire de la Maladie) — avec deux défauts :
 *   1. l'accessor `notes` n'était pas dans `$appends`, donc la valeur n'était
 *      JAMAIS retournée en JSON : à la relecture le champ apparaissait vide
 *      (perte apparente des observations) ;
 *   2. il écrasait `hdm`, un champ distinct réellement utilisé par l'interface.
 *
 * On donne à `notes` sa propre colonne TEXT, ce qui la rend persistante et
 * sérialisée automatiquement par Eloquent (colonne réelle).
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('consultations') && !Schema::hasColumn('consultations', 'notes')) {
            Schema::table('consultations', function (Blueprint $table) {
                $table->text('notes')->nullable()->after('hdm')
                    ->comment('Notes cliniques saisies par le médecin');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('consultations') && Schema::hasColumn('consultations', 'notes')) {
            Schema::table('consultations', function (Blueprint $table) {
                $table->dropColumn('notes');
            });
        }
    }
};
