<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('analyses_registre', function (Blueprint $table) {
            if (!Schema::hasColumn('analyses_registre', 'sexe')) {
                $table->string('sexe', 10)->nullable()->after('age');
            }
            if (!Schema::hasColumn('analyses_registre', 'medecin_prescripteur')) {
                $table->string('medecin_prescripteur', 150)->nullable()->after('telephone');
            }
            if (!Schema::hasColumn('analyses_registre', 'renseignement_clinique')) {
                $table->text('renseignement_clinique')->nullable()->after('medecin_prescripteur');
            }
            if (!Schema::hasColumn('analyses_registre', 'type_analyse')) {
                $table->string('type_analyse', 150)->nullable()->default('MICROBIOLOGIE')->after('renseignement_clinique');
            }
            if (!Schema::hasColumn('analyses_registre', 'technicien')) {
                $table->string('technicien', 150)->nullable()->default('TECHNICIEN SUPERIEUR EN BIOLOGIE MEDICALE')->after('type_analyse');
            }
            if (!Schema::hasColumn('analyses_registre', 'conclusion')) {
                $table->text('conclusion')->nullable()->after('technicien');
            }
        });

        Schema::table('analyses_registre_examens', function (Blueprint $table) {
            if (!Schema::hasColumn('analyses_registre_examens', 'resultat')) {
                $table->longText('resultat')->nullable()->after('nom_examen');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('analyses_registre', function (Blueprint $table) {
            $table->dropColumn([
                'sexe',
                'medecin_prescripteur',
                'renseignement_clinique',
                'type_analyse',
                'technicien',
                'conclusion',
            ]);
        });

        Schema::table('analyses_registre_examens', function (Blueprint $table) {
            $table->dropColumn('resultat');
        });
    }
};