<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Supprimer l'ancienne FK si elle existe (table 'utilisateurs' n'existe pas)
        try {
            Schema::table('rdvs', function (Blueprint $table) {
                $table->dropForeign(['id_utilisateur']);
            });
        } catch (\Exception $e) {
            // La FK n'existe pas, on continue
        }

        // Ajouter la FK correcte vers la table 'personnel'
        Schema::table('rdvs', function (Blueprint $table) {
            $table->foreign('id_utilisateur')->references('id')->on('personnel')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('rdvs', function (Blueprint $table) {
            $table->dropForeign(['id_utilisateur']);
        });
    }
};
