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
            // Ajouter les champs médicaux pour SQLite
            if (!Schema::hasColumn('consultations', 'glycemie')) {
                $table->text('glycemie')->nullable();
            }
            
            if (!Schema::hasColumn('consultations', 'tdr')) {
                $table->string('tdr', 20)->nullable(); // SQLite n'a pas d'ENUM
            }
            
            if (!Schema::hasColumn('consultations', 'traitement_recu')) {
                $table->text('traitement_recu')->nullable();
            }
            
            if (!Schema::hasColumn('consultations', 'antecedents_medicaux')) {
                $table->text('antecedents_medicaux')->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            $columns = ['glycemie', 'tdr', 'traitement_recu', 'antecedents_medicaux'];
            
            foreach ($columns as $column) {
                if (Schema::hasColumn('consultations', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
