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
        $columns = ['nom', 'prenom', 'age', 'sexe', 'adresse', 'telephone', 'profession',
            'groupe_sanguin', 'poids', 'taille', 'tension', 'temperature', 'spo2',
            'fc', 'ddr', 'dpa', 'antecedents_medicaux', 'allergies', 'contact_urgence',
            'email', 'autre_motif', 'type_consultation', 'glycemie', 'tdr', 'traitement_recu'];
        $existing = array_filter($columns, fn($col) => Schema::hasColumn('consultations', $col));
        $newCols = array_diff($columns, $existing);
        if (!empty($newCols)) {
            Schema::table('consultations', function (Blueprint $table) use ($newCols) {
                if (in_array('nom', $newCols)) $table->string('nom')->nullable();
                if (in_array('prenom', $newCols)) $table->string('prenom')->nullable();
                if (in_array('age', $newCols)) $table->integer('age')->nullable();
                if (in_array('sexe', $newCols)) $table->string('sexe')->nullable();
                if (in_array('adresse', $newCols)) $table->string('adresse')->nullable();
                if (in_array('telephone', $newCols)) $table->string('telephone')->nullable();
                if (in_array('profession', $newCols)) $table->string('profession')->nullable();
                if (in_array('groupe_sanguin', $newCols)) $table->string('groupe_sanguin')->nullable();
                if (in_array('poids', $newCols)) $table->decimal('poids', 8, 2)->nullable();
                if (in_array('taille', $newCols)) $table->decimal('taille', 8, 2)->nullable();
                if (in_array('tension', $newCols)) $table->string('tension')->nullable();
                if (in_array('temperature', $newCols)) $table->decimal('temperature', 4, 1)->nullable();
                if (in_array('spo2', $newCols)) $table->integer('spo2')->nullable();
                if (in_array('fc', $newCols)) $table->integer('fc')->nullable();
                if (in_array('ddr', $newCols)) $table->date('ddr')->nullable();
                if (in_array('dpa', $newCols)) $table->date('dpa')->nullable();
                if (in_array('antecedents_medicaux', $newCols)) $table->text('antecedents_medicaux')->nullable();
                if (in_array('allergies', $newCols)) $table->string('allergies')->nullable();
                if (in_array('contact_urgence', $newCols)) $table->string('contact_urgence')->nullable();
                if (in_array('email', $newCols)) $table->string('email')->nullable();
                if (in_array('autre_motif', $newCols)) $table->string('autre_motif')->nullable();
                if (in_array('type_consultation', $newCols)) $table->string('type_consultation')->nullable();
                if (in_array('glycemie', $newCols)) $table->text('glycemie')->nullable();
                if (in_array('tdr', $newCols)) $table->string('tdr')->nullable();
                if (in_array('traitement_recu', $newCols)) $table->text('traitement_recu')->nullable();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $columns = ['nom', 'prenom', 'age', 'sexe', 'adresse', 'telephone', 'profession',
            'groupe_sanguin', 'poids', 'taille', 'tension', 'temperature', 'spo2',
            'fc', 'ddr', 'dpa', 'antecedents_medicaux', 'allergies', 'contact_urgence',
            'email', 'autre_motif', 'type_consultation', 'glycemie', 'tdr', 'traitement_recu'];
        $existing = array_filter($columns, fn($col) => Schema::hasColumn('consultations', $col));
        if (!empty($existing)) {
            Schema::table('consultations', function (Blueprint $table) use ($existing) {
                $table->dropColumn($existing);
            });
        }
    }
};
