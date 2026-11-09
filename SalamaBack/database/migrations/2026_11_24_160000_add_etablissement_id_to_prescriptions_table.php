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
        if (Schema::hasTable('prescriptions') && !Schema::hasColumn('prescriptions', 'etablissement_id')) {
            Schema::table('prescriptions', function (Blueprint $table) {
                $table->foreignId('etablissement_id')
                    ->nullable()
                    ->after('id')
                    ->constrained('etablissements')
                    ->onDelete('cascade');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('prescriptions') && Schema::hasColumn('prescriptions', 'etablissement_id')) {
            Schema::table('prescriptions', function (Blueprint $table) {
                $table->dropForeign(['etablissement_id']);
                $table->dropColumn('etablissement_id');
            });
        }
    }
};
