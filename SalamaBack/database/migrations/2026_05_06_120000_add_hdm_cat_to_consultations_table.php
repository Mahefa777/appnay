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
            $table->text('hdm')->nullable()->comment('Histoire de la maladie');
            $table->string('cat', 255)->nullable()->comment('CAT');
            $table->string('equipe_garde', 255)->nullable()->comment('Équipe de garde');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            $table->dropColumn(['hdm', 'cat', 'equipe_garde']);
        });
    }
};
