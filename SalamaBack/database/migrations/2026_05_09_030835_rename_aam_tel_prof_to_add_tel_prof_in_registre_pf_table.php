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
        Schema::table('registre_pf', function (Blueprint $table) {
            $table->renameColumn('aam_tel_prof', 'add_tel_prof');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('registre_pf', function (Blueprint $table) {
            $table->renameColumn('add_tel_prof', 'aam_tel_prof');
        });
    }
};
