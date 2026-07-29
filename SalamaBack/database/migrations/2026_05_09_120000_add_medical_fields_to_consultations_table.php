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
        if (!Schema::hasColumn('consultations', 'glycemie')) {
            Schema::table('consultations', function (Blueprint $table) {
                $table->text('glycemie')->nullable()->comment('Glycémie du patient');
                $table->enum('tdr', ['positif', 'negatif'])->nullable()->comment('Résultat du TDR (Test Diagnostic Rapide)');
                $table->text('antecedent')->nullable()->comment('Antécédents médicaux détaillés');
                $table->text('traitement_recu')->nullable()->comment('Traitement déjà reçu par le patient');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('consultations', 'glycemie')) {
            Schema::table('consultations', function (Blueprint $table) {
                $table->dropColumn(['glycemie', 'tdr', 'antecedent', 'traitement_recu']);
            });
        }
    }
};
