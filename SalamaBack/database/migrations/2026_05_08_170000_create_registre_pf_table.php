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
        Schema::create('registre_pf', function (Blueprint $table) {
            $table->id();
            $table->date('date_registre')->comment('Date du registre (ex: 02 AVR 2025)');
            $table->string('nom_et_prenom', 150)->comment('Nom et Prénom du patient');
            $table->string('age', 10)->nullable()->comment('Âge en années');
            $table->string('add_tel_prof', 255)->nullable()->comment('AAM / Tel / Prof (Adresse / Téléphone / Profession)');
            $table->string('produit_ddr', 100)->nullable()->comment('Produit / DDR (ex: DDR 2, Triclo, cl dése...)');
            $table->string('ddr_pourcent', 100)->nullable()->comment('DDR % (détail DDR + observations)');
            $table->date('rdv')->nullable()->comment('RDV (date du prochain rendez-vous)');
            $table->timestamps();
            
            // Index pour optimiser les recherches
            $table->index('date_registre');
            $table->index('nom_et_prenom');
            $table->index('rdv');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('registre_pf');
    }
};
