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
        Schema::create('traitements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('traitement_patient_id')
                  ->constrained('traitements_patients')
                  ->onDelete('cascade');
            $table->string('medicament', 150);       // Nom du médicament ex: Perfalgan
            $table->string('type', 50)->nullable();  // ex: cp, inj, gel, amp
            // Jusqu'à 5 colonnes de dates avec leurs doses
            $table->date('date_1')->nullable();
            $table->string('dose_1', 50)->nullable();
            $table->date('date_2')->nullable();
            $table->string('dose_2', 50)->nullable();
            $table->date('date_3')->nullable();
            $table->string('dose_3', 50)->nullable();
            $table->date('date_4')->nullable();
            $table->string('dose_4', 50)->nullable();
            $table->date('date_5')->nullable();
            $table->string('dose_5', 50)->nullable();
            $table->text('notes')->nullable();
            $table->integer('ordre')->default(0); // Pour garder l'ordre des médicaments
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('traitements');
    }
};
