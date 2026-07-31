<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Les colonnes `date` et `heure` sont attendues par le code
     * (modèle, contrôleurs, accesseurs) mais n'ont jamais été créées
     * car la migration d'origine portait un timestamp antérieur à la
     * création de la table. On les ajoute ici et on remplit les
     * enregistrements existants depuis `created_at`.
     */
    public function up(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            if (!Schema::hasColumn('consultations', 'date')) {
                $table->date('date')->nullable()->after('etablissement_id');
            }
            if (!Schema::hasColumn('consultations', 'heure')) {
                $table->time('heure')->nullable()->after('date');
            }
        });

        DB::table('consultations')
            ->whereNull('date')
            ->update(['date' => DB::raw('DATE(created_at)')]);

        DB::table('consultations')
            ->whereNull('heure')
            ->update(['heure' => DB::raw('TIME(created_at)')]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            if (Schema::hasColumn('consultations', 'heure')) {
                $table->dropColumn('heure');
            }
            if (Schema::hasColumn('consultations', 'date')) {
                $table->dropColumn('date');
            }
        });
    }
};
