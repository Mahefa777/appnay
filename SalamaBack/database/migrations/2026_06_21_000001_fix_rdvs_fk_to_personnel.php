<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rdvs', function (Blueprint $table) {
            $table->dropForeign(['id_utilisateur']);
            $table->foreign('id_utilisateur')->references('id')->on('personnel')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('rdvs', function (Blueprint $table) {
            $table->dropForeign(['id_utilisateur']);
            $table->foreign('id_utilisateur')->references('id')->on('users')->onDelete('cascade');
        });
    }
};
