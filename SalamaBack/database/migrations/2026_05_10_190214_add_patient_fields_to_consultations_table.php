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
            // Champs patient stockés directement dans consultations
            $table->string('nom')->nullable();
            $table->string('prenom')->nullable();
            $table->integer('age')->nullable();
            $table->string('sexe')->nullable();
            $table->string('adresse')->nullable();
            $table->string('telephone')->nullable();
            $table->string('profession')->nullable();
            $table->string('groupe_sanguin')->nullable();
            $table->decimal('poids', 8, 2)->nullable();
            $table->decimal('taille', 8, 2)->nullable();
            $table->string('tension')->nullable();
            $table->decimal('temperature', 4, 1)->nullable();
            $table->integer('spo2')->nullable();
            $table->integer('fc')->nullable();
            $table->date('ddr')->nullable();
            $table->date('dpa')->nullable();
            $table->text('antecedents_medicaux')->nullable();
            $table->string('allergies')->nullable();
            $table->string('contact_urgence')->nullable();
            $table->string('email')->nullable();
            
            // Champs consultation supplémentaires
            $table->string('autre_motif')->nullable();
            $table->string('type_consultation')->nullable();
            $table->text('glycemie')->nullable();
            $table->string('tdr')->nullable();
            $table->text('traitement_recu')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            $table->dropColumn([
                'nom', 'prenom', 'age', 'sexe', 'adresse', 'telephone', 'profession',
                'groupe_sanguin', 'poids', 'taille', 'tension', 'temperature', 'spo2',
                'fc', 'ddr', 'dpa', 'antecedents_medicaux', 'allergies', 'contact_urgence',
                'email', 'autre_motif', 'type_consultation', 'glycemie', 'tdr', 'traitement_recu'
            ]);
        });
    }
};
