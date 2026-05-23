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
        // Vérifier si la table existe avant de la modifier
        if (Schema::hasTable('consultations')) {
            Schema::table('consultations', function (Blueprint $table) {
                // Ajouter les nouveaux champs spécifiés
                $table->date('date')->after('id'); // Date de consultation
                $table->time('heure')->after('date'); // Heure de consultation
                $table->string('nom')->after('heure'); // Nom du patient
                $table->string('prenom')->after('nom'); // Prénom du patient
                $table->integer('age')->nullable()->after('prenom'); // Âge du patient
                $table->enum('sexe', ['M', 'F', 'Autre'])->nullable()->after('age'); // Sexe du patient
                $table->text('adresse')->nullable()->after('sexe'); // Adresse du patient
                $table->string('telephone', 20)->nullable()->after('adresse'); // Téléphone du patient
                $table->string('profession')->nullable()->after('telephone'); // Profession du patient
                $table->date('ddr')->nullable()->after('profession'); // Date des dernières règles
                $table->date('dpa')->nullable()->after('ddr'); // Date présumée d'accouchement
                $table->text('observations')->nullable()->after('dpa'); // Observations générales
                $table->json('signe_vitaux')->nullable()->after('observations'); // Signes vitaux (JSON)
                $table->string('equipe_garde')->nullable()->after('signe_vitaux'); // Équipe de garde
                $table->text('prescription')->nullable()->after('equipe_garde'); // Prescription médicale
                
                // Supprimer les anciens champs qui ne sont plus nécessaires
                $table->dropColumn(['consultation_date', 'consultation_time', 'reason', 'symptoms']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            // Restaurer les anciens champs
            $table->date('consultation_date');
            $table->time('consultation_time')->nullable();
            $table->string('reason')->nullable();
            $table->text('symptoms')->nullable();
            
            // Supprimer les nouveaux champs
            $table->dropColumn([
                'date', 'heure', 'nom', 'prenom', 'age', 'sexe', 'adresse', 
                'telephone', 'profession', 'ddr', 'dpa', 'observations', 
                'signe_vitaux', 'equipe_garde', 'prescription'
            ]);
        });
    }
};
