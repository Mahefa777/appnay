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
        Schema::table('services', function (Blueprint $table) {
            if (!Schema::hasColumn('services', 'etablissement_id')) {
                $table->unsignedBigInteger('etablissement_id')->nullable()->after('id');
                $table->foreign('etablissement_id')->references('id')->on('etablissements')->cascadeOnDelete();
            }
            if (!Schema::hasColumn('services', 'code')) {
                $table->string('code', 50)->nullable()->after('name');
            }
            $table->unique(['etablissement_id', 'code'], 'services_etab_code_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropUnique('services_etab_code_unique');
            if (Schema::hasColumn('services', 'code')) {
                $table->dropColumn('code');
            }
            if (Schema::hasColumn('services', 'etablissement_id')) {
                $table->dropForeign(['etablissement_id']);
                $table->dropColumn('etablissement_id');
            }
        });
    }
};
