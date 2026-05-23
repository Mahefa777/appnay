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
        // Table materiel (maître)
        Schema::create('materiel', function (Blueprint $table) {
            $table->id()->comment('Identifiant unique auto-incrémenté de l\'équipement');
            $table->string('nom', 150)->comment('Nom de l\'équipement ou ensemble');
            $table->unsignedSmallInteger('quantite')->default(1)->comment('Nombre d\'unités disponibles');
            $table->string('categorie', 100)->nullable()->comment('Catégorie fonctionnelle');
            $table->string('observation', 255)->nullable()->comment('Précision complémentaire');
            $table->boolean('est_ensemble')->default(false)->comment('Indique si c\'est un ensemble composé');
            $table->timestamps();
        });

        // Table materiel_composant (détail)
        Schema::create('materiel_composant', function (Blueprint $table) {
            $table->id()->comment('Identifiant unique auto-incrémenté du composant');
            $table->unsignedBigInteger('materiel_id')->comment('Clé étrangère vers materiel');
            $table->string('nom_composant', 200)->comment('Nom de l\'instrument composant');
            $table->unsignedSmallInteger('quantite')->default(1)->comment('Nombre d\'unités du composant');
            $table->string('observation', 255)->nullable()->comment('Note complémentaire');
            $table->timestamps();

            $table->foreign('materiel_id')
                  ->references('id')
                  ->on('materiel')
                  ->onDelete('cascade')
                  ->onUpdate('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('materiel_composant');
        Schema::dropIfExists('materiel');
    }
};
