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
            // Ajouter les champs DDR et DPA manquants
            if (!Schema::hasColumn('consultations', 'ddr')) {
                $table->date('ddr')->nullable()->after('profession');
            }
            if (!Schema::hasColumn('consultations', 'dpa')) {
                $table->date('dpa')->nullable()->after('ddr');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            // Supprimer les champs ajoutés
            if (Schema::hasColumn('consultations', 'ddr')) {
                $table->dropColumn('ddr');
            }
            if (Schema::hasColumn('consultations', 'dpa')) {
                $table->dropColumn('dpa');
            }
        });
    }
};
