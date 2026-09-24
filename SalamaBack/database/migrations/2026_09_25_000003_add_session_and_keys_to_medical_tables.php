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
        // Consultations
        Schema::table('consultations', function (Blueprint $table) {
            if (!Schema::hasColumn('consultations', 'session_id')) {
                $table->unsignedBigInteger('session_id')->nullable()->after('etablissement_id');
                $table->foreign('session_id')->references('id')->on('care_sessions')->nullOnDelete();
            }
        });

        // Analyses Registre
        Schema::table('analyses_registre', function (Blueprint $table) {
            if (!Schema::hasColumn('analyses_registre', 'session_id')) {
                $table->unsignedBigInteger('session_id')->nullable()->after('id');
                $table->foreign('session_id')->references('id')->on('care_sessions')->nullOnDelete();
            }
            if (!Schema::hasColumn('analyses_registre', 'patient_id')) {
                $table->unsignedBigInteger('patient_id')->nullable()->after('session_id');
                $table->foreign('patient_id')->references('id')->on('patients')->nullOnDelete();
            }
        });

        // Examens individuels
        Schema::table('analyses_registre_examens', function (Blueprint $table) {
            if (!Schema::hasColumn('analyses_registre_examens', 'service_code')) {
                $table->string('service_code', 50)->nullable()->after('nom_examen');
            }
            if (!Schema::hasColumn('analyses_registre_examens', 'statut_realisation')) {
                $table->enum('statut_realisation', ['demande', 'en_cours', 'termine', 'annule'])->default('demande')->after('service_code');
            }
        });

        // Traitements Patients
        Schema::table('traitements_patients', function (Blueprint $table) {
            if (!Schema::hasColumn('traitements_patients', 'session_id')) {
                $table->unsignedBigInteger('session_id')->nullable()->after('etablissement_id');
                $table->foreign('session_id')->references('id')->on('care_sessions')->nullOnDelete();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('traitements_patients', function (Blueprint $table) {
            if (Schema::hasColumn('traitements_patients', 'session_id')) {
                $table->dropForeign(['session_id']);
                $table->dropColumn('session_id');
            }
        });

        Schema::table('analyses_registre_examens', function (Blueprint $table) {
            if (Schema::hasColumn('analyses_registre_examens', 'statut_realisation')) {
                $table->dropColumn('statut_realisation');
            }
            if (Schema::hasColumn('analyses_registre_examens', 'service_code')) {
                $table->dropColumn('service_code');
            }
        });

        Schema::table('analyses_registre', function (Blueprint $table) {
            if (Schema::hasColumn('analyses_registre', 'patient_id')) {
                $table->dropForeign(['patient_id']);
                $table->dropColumn('patient_id');
            }
            if (Schema::hasColumn('analyses_registre', 'session_id')) {
                $table->dropForeign(['session_id']);
                $table->dropColumn('session_id');
            }
        });

        Schema::table('consultations', function (Blueprint $table) {
            if (Schema::hasColumn('consultations', 'session_id')) {
                $table->dropForeign(['session_id']);
                $table->dropColumn('session_id');
            }
        });
    }
};
