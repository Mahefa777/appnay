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

            // SQLite refuse DROP COLUMN si la colonne est référencée par un
            // index ("error in index ... after drop column") : on retire
            // d'abord les index portant sur ces colonnes.
            $legacy = ['consultation_date', 'consultation_time', 'reason', 'symptoms'];
            $present = array_values(array_filter($legacy, fn ($c) => Schema::hasColumn('consultations', $c)));

            if ($present) {
                $indexNames = collect(Schema::getIndexes('consultations'))
                    ->filter(fn ($index) => count(array_intersect($index['columns'] ?? [], $present)) > 0)
                    ->pluck('name');

                if ($indexNames->isNotEmpty()) {
                    Schema::table('consultations', function (Blueprint $table) use ($indexNames) {
                        foreach ($indexNames as $name) {
                            $table->dropIndex($name);
                        }
                    });
                }
            }

            Schema::table('consultations', function (Blueprint $table) use ($present) {
                // Ajouter les nouveaux champs spécifiés, uniquement s'ils sont
                // absents (une colonne déjà présente ferait échouer la migration).
                if (!Schema::hasColumn('consultations', 'date'))       $table->date('date');
                if (!Schema::hasColumn('consultations', 'heure'))      $table->time('heure');
                if (!Schema::hasColumn('consultations', 'nom'))        $table->string('nom');
                if (!Schema::hasColumn('consultations', 'prenom'))     $table->string('prenom');
                if (!Schema::hasColumn('consultations', 'age'))        $table->integer('age')->nullable();
                if (!Schema::hasColumn('consultations', 'sexe'))       $table->enum('sexe', ['M', 'F', 'Autre'])->nullable();
                if (!Schema::hasColumn('consultations', 'adresse'))    $table->text('adresse')->nullable();
                if (!Schema::hasColumn('consultations', 'telephone'))  $table->string('telephone', 20)->nullable();
                if (!Schema::hasColumn('consultations', 'profession')) $table->string('profession')->nullable();
                if (!Schema::hasColumn('consultations', 'ddr'))        $table->date('ddr')->nullable();
                if (!Schema::hasColumn('consultations', 'dpa'))        $table->date('dpa')->nullable();
                if (!Schema::hasColumn('consultations', 'observations')) $table->text('observations')->nullable();
                if (!Schema::hasColumn('consultations', 'signe_vitaux')) $table->json('signe_vitaux')->nullable();
                if (!Schema::hasColumn('consultations', 'equipe_garde')) $table->string('equipe_garde')->nullable();
                if (!Schema::hasColumn('consultations', 'prescription')) $table->text('prescription')->nullable();

                // Supprimer les anciens champs qui ne sont plus nécessaires
                foreach ($present as $column) {
                    $table->dropColumn($column);
                }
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
