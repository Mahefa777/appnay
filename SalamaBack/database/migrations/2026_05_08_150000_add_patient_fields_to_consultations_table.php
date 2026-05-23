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
            // Ajouter les champs patient manquants s'ils n'existent pas déjà
            if (!Schema::hasColumn('consultations', 'nom')) {
                $table->string('nom')->after('patient_id');
            }
            if (!Schema::hasColumn('consultations', 'prenom')) {
                $table->string('prenom')->after('nom');
            }
            if (!Schema::hasColumn('consultations', 'age')) {
                $table->integer('age')->after('prenom');
            }
            if (!Schema::hasColumn('consultations', 'sexe')) {
                $table->enum('sexe', ['M', 'F', 'Autre'])->nullable()->after('age');
            }
            if (!Schema::hasColumn('consultations', 'adresse')) {
                $table->text('adresse')->nullable()->after('sexe');
            }
            if (!Schema::hasColumn('consultations', 'telephone')) {
                $table->string('telephone', 20)->nullable()->after('adresse');
            }
            if (!Schema::hasColumn('consultations', 'profession')) {
                $table->string('profession')->nullable()->after('telephone');
            }
            if (!Schema::hasColumn('consultations', 'groupe_sanguin')) {
                $table->string('groupe_sanguin')->nullable()->after('profession');
            }
            if (!Schema::hasColumn('consultations', 'poids')) {
                $table->decimal('poids', 5, 2)->nullable()->after('groupe_sanguin');
            }
            if (!Schema::hasColumn('consultations', 'taille')) {
                $table->decimal('taille', 5, 2)->nullable()->after('poids');
            }
            if (!Schema::hasColumn('consultations', 'tension')) {
                $table->string('tension', 50)->nullable()->after('taille');
            }
            if (!Schema::hasColumn('consultations', 'temperature')) {
                $table->decimal('temperature', 3, 1)->nullable()->after('tension');
            }
            if (!Schema::hasColumn('consultations', 'spo2')) {
                $table->integer('spo2')->nullable()->after('temperature');
            }
            if (!Schema::hasColumn('consultations', 'fc')) {
                $table->integer('fc')->nullable()->after('spo2');
            }
            if (!Schema::hasColumn('consultations', 'antecedents_medicaux')) {
                $table->text('antecedents_medicaux')->nullable()->after('fc');
            }
            if (!Schema::hasColumn('consultations', 'allergies')) {
                $table->text('allergies')->nullable()->after('antecedents_medicaux');
            }
            if (!Schema::hasColumn('consultations', 'contact_urgence')) {
                $table->string('contact_urgence')->nullable()->after('allergies');
            }
            if (!Schema::hasColumn('consultations', 'email')) {
                $table->string('email')->nullable()->after('contact_urgence');
            }
            
            // Ajouter les champs consultation manquants
            if (!Schema::hasColumn('consultations', 'motif')) {
                $table->string('motif')->nullable()->after('email');
            }
            if (!Schema::hasColumn('consultations', 'autre_motif')) {
                $table->string('autre_motif')->nullable()->after('motif');
            }
            if (!Schema::hasColumn('consultations', 'type_consultation')) {
                $table->string('type_consultation')->nullable()->after('autre_motif');
            }
            if (!Schema::hasColumn('consultations', 'diagnostic')) {
                $table->text('diagnostic')->nullable()->after('type_consultation');
            }
            if (!Schema::hasColumn('consultations', 'symptomes')) {
                $table->text('symptomes')->nullable()->after('diagnostic');
            }
            if (!Schema::hasColumn('consultations', 'traitement')) {
                $table->text('traitement')->nullable()->after('symptomes');
            }
            if (!Schema::hasColumn('consultations', 'montant')) {
                $table->decimal('montant', 10, 2)->nullable()->after('traitement');
            }
            if (!Schema::hasColumn('consultations', 'statut_paiement')) {
                $table->enum('statut_paiement', ['paye', 'pending', 'impaye'])->default('pending')->after('montant');
            }
            
            // Rendre patient_id nullable pour permettre les consultations sans référence patient
            $table->foreignId('patient_id')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            // Supprimer les champs ajoutés
            $columnsToDrop = [
                'nom', 'prenom', 'age', 'sexe', 'adresse', 'telephone', 
                'profession', 'groupe_sanguin', 'poids', 'taille', 'tension',
                'temperature', 'spo2', 'fc', 'antecedents_medicaux', 'allergies',
                'contact_urgence', 'email', 'motif', 'autre_motif', 
                'type_consultation', 'diagnostic', 'symptomes', 'traitement',
                'montant', 'statut_paiement'
            ];
            
            foreach ($columnsToDrop as $column) {
                if (Schema::hasColumn('consultations', $column)) {
                    $table->dropColumn($column);
                }
            }
            
            // Rendre patient_id non nullable
            $table->foreignId('patient_id')->nullable(false)->change();
        });
    }
};
