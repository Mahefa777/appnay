<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Réaligner le schéma des traitements sur ce qu'attendent
     * TraitementPatient / TraitementLigne / TraitementController :
     *
     *  - `traitements_patients` : colonnes `sexe`, `patient_id`, `personnel_id`
     *    envoyées par le frontend et utilisées par le contrôleur, mais absentes
     *  - `traitements` : colonnes `deleted_at` (trait SoftDeletes du modèle),
     *    `created_by`, `personnel_id`, `fait` (utilisées par le contrôleur)
     */
    public function up(): void
    {
        Schema::table('traitements_patients', function (Blueprint $table) {
            if (!Schema::hasColumn('traitements_patients', 'sexe')) {
                $table->string('sexe', 10)->nullable()->after('prenom');
            }
            if (!Schema::hasColumn('traitements_patients', 'patient_id')) {
                $table->unsignedBigInteger('patient_id')->nullable()->index()->after('id');
            }
            if (!Schema::hasColumn('traitements_patients', 'personnel_id')) {
                $table->unsignedBigInteger('personnel_id')->nullable()->index();
            }
        });

        Schema::table('traitements', function (Blueprint $table) {
            if (!Schema::hasColumn('traitements', 'deleted_at')) {
                $table->softDeletes();
            }
            if (!Schema::hasColumn('traitements', 'created_by')) {
                $table->unsignedBigInteger('created_by')->nullable()->index();
            }
            if (!Schema::hasColumn('traitements', 'personnel_id')) {
                $table->unsignedBigInteger('personnel_id')->nullable()->index();
            }
            if (!Schema::hasColumn('traitements', 'fait')) {
                $table->boolean('fait')->default(false);
            }
        });
    }

    public function down(): void
    {
        Schema::table('traitements_patients', function (Blueprint $table) {
            foreach (['sexe', 'personnel_id'] as $col) {
                if (Schema::hasColumn('traitements_patients', $col)) {
                    $table->dropColumn($col);
                }
            }
            // Drop index BEFORE column to avoid SQLite error
            if (Schema::hasColumn('traitements_patients', 'patient_id')) {
                $table->dropIndex('patient_id');
                $table->dropColumn('patient_id');
            }
        });

        Schema::table('traitements', function (Blueprint $table) {
            foreach (['deleted_at', 'created_by', 'personnel_id', 'fait'] as $col) {
                if (Schema::hasColumn('traitements', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
