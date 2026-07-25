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
        Schema::table('traitements_patients', function (Blueprint $table) {
            $table->string('statut', 50)->default('traitement_continue')->after('glycemie');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('traitements_patients', function (Blueprint $table) {
            $table->dropColumn('statut');
        });
    }
};
