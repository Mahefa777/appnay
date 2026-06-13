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
        Schema::table('consultations', function (Blueprint $table) {
            if (!Schema::hasColumn('consultations', 'statut')) {
                $table->enum('statut', [
                    'consultation_generale',
                    'hospitalise',
                    'traitement_continue',
                    'echographie',
                    'analyses',
                    'planification_familiale',
                    'consultation_prenatale'
                ])->default('consultation_generale')->after('type_consultation');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            if (Schema::hasColumn('consultations', 'statut')) {
                $table->dropColumn('statut');
            }
        });
    }
};
