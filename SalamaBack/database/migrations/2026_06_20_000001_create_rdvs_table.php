<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rdvs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_patient')->constrained('patients')->onDelete('cascade');
            $table->foreignId('id_utilisateur')->constrained('utilisateurs')->onDelete('cascade');
            $table->date('date_rdv');
            $table->time('heure_rdv');
            $table->string('motif', 1000);
            $table->enum('statut', ['planifié', 'confirmé', 'annulé', 'effectué'])->default('planifié');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rdvs');
    }
};
