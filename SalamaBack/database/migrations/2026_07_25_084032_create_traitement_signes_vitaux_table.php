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
        Schema::create('traitement_signes_vitaux', function (Blueprint $table) {
            $table->id();
            $table->foreignId('traitement_patient_id')->constrained('traitements_patients')->onDelete('cascade');
            $table->foreignId('personnel_id')->nullable()->constrained('personnel')->onDelete('set null');
            $table->string('ta', 20)->nullable();
            $table->string('temperature', 10)->nullable();
            $table->string('spo2', 10)->nullable();
            $table->string('fc', 10)->nullable();
            $table->string('glycemie', 20)->nullable();
            $table->timestamp('measured_at')->useCurrent();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('traitement_signes_vitaux');
    }
};
