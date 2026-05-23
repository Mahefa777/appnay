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
        // Table analyses_registre (maître)
        Schema::create('analyses_registre', function (Blueprint $table) {
            $table->id()->comment('Identifiant unique auto-incrémenté');
            $table->date('date_analyse')->comment('Date de l\'analyse');
            $table->string('nom', 150)->comment('Nom du patient');
            $table->string('prenom', 150)->comment('Prénom du patient');
            $table->unsignedInteger('age')->comment('Âge en années');
            $table->string('adresse', 255)->nullable()->comment('Adresse du patient');
            $table->string('telephone', 20)->nullable()->comment('Téléphone du patient');
            $table->enum('statut_paiement', ['recu', 'paye', 'non_paye'])->default('non_paye')->comment('Statut du paiement');
            $table->timestamps();
        });

        // Table analyses_registre_examens (détail)
        Schema::create('analyses_registre_examens', function (Blueprint $table) {
            $table->id()->comment('Identifiant unique auto-incrémenté');
            $table->unsignedBigInteger('analyse_registre_id')->comment('Clé étrangère vers analyses_registre');
            $table->string('nom_examen', 200)->comment('Nom de l\'examen (ex: UCBU, Antibiogramme, Créatininémie, HBBIC)');
            $table->timestamps();

            $table->foreign('analyse_registre_id')
                  ->references('id')
                  ->on('analyses_registre')
                  ->onDelete('cascade')
                  ->onUpdate('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('analyses_registre_examens');
        Schema::dropIfExists('analyses_registre');
    }
};
