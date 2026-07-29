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
        if (!Schema::hasTable('registre_cpn_echo')) { return; }
        if (!Schema::hasColumn('registre_cpn_echo', 'type')) {
            Schema::table('registre_cpn_echo', function (Blueprint $table) {
                $table->enum('type', ['CPN', 'Échographie'])->nullable()->after('profession');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (!Schema::hasTable('registre_cpn_echo')) { return; }
        if (Schema::hasColumn('registre_cpn_echo', 'type')) {
            Schema::table('registre_cpn_echo', function (Blueprint $table) {
                $table->dropColumn('type');
            });
        }
    }
};
