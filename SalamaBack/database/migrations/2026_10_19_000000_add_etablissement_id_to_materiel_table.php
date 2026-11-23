<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Run the migrations. */
    public function up(): void
    {
        Schema::table('materiel', function (Blueprint $table) {
            if (!Schema::hasColumn('materiel', 'etablissement_id')) {
                $table->foreignId('etablissement_id')->nullable()->after('id');
            }
            $table->index('etablissement_id', 'idx_materiel_etablissement');
            $table->foreign('etablissement_id', 'materiel_etablissement_id_foreign')
                  ->references('id')->on('etablissements')
                  ->onDelete('cascade')->onUpdate('cascade');
        });
    }

    /** Reverse the migrations. */
    public function down(): void
    {
        Schema::table('materiel', function (Blueprint $table) {
            $table->dropForeign('materiel_etablissement_id_foreign');
            $table->dropIndex('idx_materiel_etablissement');
            $table->dropColumn('etablissement_id');
        });
    }
};
