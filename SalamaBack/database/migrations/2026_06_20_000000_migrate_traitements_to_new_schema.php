<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('traitements', 'traitement_patient_id')) {
            Schema::table('traitements', function (Blueprint $table) {
                $table->unsignedBigInteger('traitement_patient_id')->nullable()->after('id');
            });
        }
        if (!Schema::hasColumn('traitements', 'type')) {
            Schema::table('traitements', function (Blueprint $table) {
                $table->string('type', 50)->nullable()->after('medicament');
                $table->date('date_1')->nullable();
                $table->string('dose_1', 50)->nullable();
                $table->date('date_2')->nullable();
                $table->string('dose_2', 50)->nullable();
                $table->date('date_3')->nullable();
                $table->string('dose_3', 50)->nullable();
                $table->date('date_4')->nullable();
                $table->string('dose_4', 50)->nullable();
                $table->date('date_5')->nullable();
                $table->string('dose_5', 50)->nullable();
                $table->text('notes')->nullable();
                $table->integer('ordre')->default(0);
            });
        }

        // Migrate existing data: link traitements to traitements_patients via id_patient -> patient_id
        try {
            if (Schema::hasColumn('traitements', 'traitement_patient_id')) {
                DB::statement('
                    UPDATE traitements t
                    JOIN traitements_patients tp ON tp.patient_id = t.id_patient
                    SET t.traitement_patient_id = tp.id
                    WHERE t.traitement_patient_id IS NULL
                ');
            }
        } catch (\Exception $e) {
            // Table or column may not exist yet — skip data migration
        }

        // Add FK constraint
        try {
            if (Schema::hasColumn('traitements', 'traitement_patient_id')) {
                Schema::table('traitements', function (Blueprint $table) {
                    $table->foreign('traitement_patient_id')
                          ->references('id')
                          ->on('traitements_patients')
                          ->onDelete('cascade');
                });
            }
        } catch (\Exception $e) {
            // FK may already exist
        }
    }

    public function down(): void
    {
        Schema::table('traitements', function (Blueprint $table) {
            $table->dropForeign(['traitement_patient_id']);
            $table->dropColumn([
                'traitement_patient_id', 'type', 'notes', 'ordre',
                'date_1', 'dose_1', 'date_2', 'dose_2', 'date_3', 'dose_3',
                'date_4', 'dose_4', 'date_5', 'dose_5',
            ]);
        });
    }
};
