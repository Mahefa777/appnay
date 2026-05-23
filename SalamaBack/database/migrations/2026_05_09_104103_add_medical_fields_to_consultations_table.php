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
            // Ajouter les champs médicaux s'ils n'existent pas déjà
            if (!Schema::hasColumn('consultations', 'glycemie')) {
                $table->text('glycemie')->nullable()->after('equipe_garde');
            }
            
            if (!Schema::hasColumn('consultations', 'tdr')) {
                $table->enum('tdr', ['positif', 'negatif'])->nullable()->after('glycemie');
            }
            
            if (!Schema::hasColumn('consultations', 'traitement_recu')) {
                $table->text('traitement_recu')->nullable()->after('tdr');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            // Supprimer les champs médicaux s'ils existent
            if (Schema::hasColumn('consultations', 'glycemie')) {
                $table->dropColumn('glycemie');
            }
            
            if (Schema::hasColumn('consultations', 'tdr')) {
                $table->dropColumn('tdr');
            }
            
            if (Schema::hasColumn('consultations', 'traitement_recu')) {
                $table->dropColumn('traitement_recu');
            }
        });
    }
};
