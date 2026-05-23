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
        Schema::create('traitements_patients', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 100);
            $table->string('prenom', 100);
            $table->string('age', 10)->nullable();
            $table->string('adresse', 255)->nullable();
            $table->string('profession', 100)->nullable();
            $table->string('telephone', 100)->nullable();
            // Signes vitaux
            $table->string('ta', 20)->nullable();        // Tension artérielle ex: 13/7
            $table->string('temperature', 10)->nullable(); // ex: 36.9
            $table->string('spo2', 10)->nullable();       // ex: 98
            $table->string('fc', 10)->nullable();          // Fréquence cardiaque ex: 88
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('traitements_patients');
    }
};
