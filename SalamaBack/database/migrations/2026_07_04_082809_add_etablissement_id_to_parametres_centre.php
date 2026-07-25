<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('parametres_centre', function (Blueprint $table) {
            // Ajout de la colonne etablissement_id (nullable pour compatibilité avec les données existantes)
            $table->unsignedBigInteger('etablissement_id')->nullable()->after('id');
        });
    }

    public function down(): void
    {
        Schema::table('parametres_centre', function (Blueprint $table) {
            $table->dropColumn('etablissement_id');
        });
    }
};
