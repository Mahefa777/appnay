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
        if (!Schema::hasTable('consultations')) {
            return;
        }

        // Supprimer les anciens champs dupliqués qui ne sont plus utilisés
        $columnsToDrop = [
            'consultation_date',
            'consultation_time', 
            'reason',
            'symptoms',
            'diagnosis',
            'treatment',
            'notes',
            'next_follow_up',
            'status',
            'consultation_fee',
            'payment_status'
        ];

        // SQLite refuse DROP COLUMN si la colonne est référencée par un index
        // ("error in index ... after drop column"). On retire donc d'abord les
        // index qui portent sur les colonnes à supprimer.
        //
        // MySQL ajuste automatiquement les index lors d'un DROP COLUMN (y compris
        // les index composites couverts par une contrainte de clé étrangère), et
        // interdit de supprimer manuellement un index encore utilisé par une FK.
        // On ne pré-supprime donc les index que pour SQLite.
        if (Schema::getConnection()->getDriverName() === 'sqlite') {
            $indexNames = collect(Schema::getIndexes('consultations'))
                ->filter(function ($index) use ($columnsToDrop) {
                    return count(array_intersect($index['columns'] ?? [], $columnsToDrop)) > 0;
                })
                ->pluck('name');

            if ($indexNames->isNotEmpty()) {
                Schema::table('consultations', function (Blueprint $table) use ($indexNames) {
                    foreach ($indexNames as $name) {
                        $table->dropIndex($name);
                    }
                });
            }
        }

        Schema::table('consultations', function (Blueprint $table) use ($columnsToDrop) {
            foreach ($columnsToDrop as $column) {
                if (Schema::hasColumn('consultations', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            // Restaurer les anciens champs si nécessaire (pour rollback)
            if (!Schema::hasColumn('consultations', 'consultation_date')) {
                $table->date('consultation_date')->nullable();
            }
            if (!Schema::hasColumn('consultations', 'consultation_time')) {
                $table->time('consultation_time')->nullable();
            }
            if (!Schema::hasColumn('consultations', 'reason')) {
                $table->string('reason')->nullable();
            }
            if (!Schema::hasColumn('consultations', 'symptoms')) {
                $table->text('symptoms')->nullable();
            }
            if (!Schema::hasColumn('consultations', 'diagnosis')) {
                $table->text('diagnosis')->nullable();
            }
            if (!Schema::hasColumn('consultations', 'treatment')) {
                $table->text('treatment')->nullable();
            }
            if (!Schema::hasColumn('consultations', 'notes')) {
                $table->text('notes')->nullable();
            }
            if (!Schema::hasColumn('consultations', 'next_follow_up')) {
                $table->date('next_follow_up')->nullable();
            }
            if (!Schema::hasColumn('consultations', 'status')) {
                $table->string('status')->default('completed');
            }
            if (!Schema::hasColumn('consultations', 'consultation_fee')) {
                $table->decimal('consultation_fee', 8, 2)->nullable();
            }
            if (!Schema::hasColumn('consultations', 'payment_status')) {
                $table->string('payment_status')->default('pending');
            }
        });
    }
};
