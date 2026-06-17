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
        Schema::table('traitements', function (Blueprint $table) {
            if (!Schema::hasColumn('traitements', 'heure_prise')) {
                $table->string('heure_prise', 100)->nullable()->after('notes');
            }
            if (!Schema::hasColumn('traitements', 'nbr_jours')) {
                $table->integer('nbr_jours')->nullable()->after('heure_prise');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('traitements', function (Blueprint $table) {
            if (Schema::hasColumn('traitements', 'heure_prise')) {
                $table->dropColumn('heure_prise');
            }
            if (Schema::hasColumn('traitements', 'nbr_jours')) {
                $table->dropColumn('nbr_jours');
            }
        });
    }
};
