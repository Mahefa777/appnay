<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * La colonne `personnel_id` est attendue par le modèle Consultation
     * (relation `personnel()`, fillable, et `ConsultationController::store`)
     * mais n'a jamais été créée.
     */
    public function up(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            if (!Schema::hasColumn('consultations', 'personnel_id')) {
                $table->unsignedBigInteger('personnel_id')->nullable()->index()->after('doctor_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            if (Schema::hasColumn('consultations', 'personnel_id')) {
                $table->dropColumn('personnel_id');
            }
        });
    }
};
