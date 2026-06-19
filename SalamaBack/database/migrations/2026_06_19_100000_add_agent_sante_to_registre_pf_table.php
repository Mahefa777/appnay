<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('registre_pf', function (Blueprint $table) {
            $table->string('agent_sante', 150)->nullable()->after('add_tel_prof')->comment('Agent de santé / Équipe de garde');
        });
    }

    public function down(): void
    {
        Schema::table('registre_pf', function (Blueprint $table) {
            $table->dropColumn('agent_sante');
        });
    }
};
