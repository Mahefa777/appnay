<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Réaligner la table `patients` sur le schéma attendu par le code
     * (modèle Patient, contrôleurs, frontend) :
     *  - colonnes `nom`, `prenom`, `sexe`, `age`, `profession`, `poids`,
     *    `taille`, `glycemie`, `personnel_id` (utilisées par l'app mais absentes)
     *  - `deleted_at` requis par le trait SoftDeletes du modèle
     *  - `name`, `email`, `phone` rendus nullables (l'app crée des patients
     *    sans `name` et parfois sans email/téléphone)
     *  - backfill des données existantes depuis les anciennes colonnes
     */
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            if (!Schema::hasColumn('patients', 'nom')) {
                $table->string('nom', 255)->nullable()->after('id');
            }
            if (!Schema::hasColumn('patients', 'prenom')) {
                $table->string('prenom', 255)->nullable()->after('nom');
            }
            if (!Schema::hasColumn('patients', 'sexe')) {
                $table->string('sexe', 10)->nullable()->after('prenom');
            }
            if (!Schema::hasColumn('patients', 'age')) {
                $table->integer('age')->nullable()->after('sexe');
            }
            if (!Schema::hasColumn('patients', 'profession')) {
                $table->string('profession', 255)->nullable()->after('address');
            }
            if (!Schema::hasColumn('patients', 'poids')) {
                $table->decimal('poids', 8, 2)->nullable();
            }
            if (!Schema::hasColumn('patients', 'taille')) {
                $table->decimal('taille', 8, 2)->nullable();
            }
            if (!Schema::hasColumn('patients', 'glycemie')) {
                $table->string('glycemie', 50)->nullable();
            }
            if (!Schema::hasColumn('patients', 'personnel_id')) {
                $table->unsignedBigInteger('personnel_id')->nullable()->index();
            }
            if (!Schema::hasColumn('patients', 'deleted_at')) {
                $table->softDeletes();
            }
        });

        Schema::table('patients', function (Blueprint $table) {
            if (Schema::hasColumn('patients', 'name')) {
                $table->string('name', 255)->nullable()->change();
            }
            if (Schema::hasColumn('patients', 'email')) {
                $table->string('email', 255)->nullable()->change();
            }
            if (Schema::hasColumn('patients', 'phone')) {
                $table->string('phone', 255)->nullable()->change();
            }
        });

        DB::statement('UPDATE patients SET nom = name WHERE nom IS NULL AND name IS NOT NULL');
        DB::statement('UPDATE patients SET sexe = gender WHERE sexe IS NULL AND gender IS NOT NULL');
    }

    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            foreach (['nom', 'prenom', 'sexe', 'age', 'profession', 'poids', 'taille', 'glycemie', 'personnel_id', 'deleted_at'] as $col) {
                if (Schema::hasColumn('patients', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
