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
        Schema::table('registre_cpn_echo', function (Blueprint $table) {
            $table->text('observations')->nullable()->after('sa');
            $table->string('presentation')->nullable()->after('observations');
            $table->text('biometrie')->nullable()->after('presentation');
            $table->string('placenta')->nullable()->after('biometrie');
            $table->string('liquide_amniotique')->nullable()->after('placenta');
            $table->text('compte_rendu')->nullable()->after('liquide_amniotique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('registre_cpn_echo', function (Blueprint $table) {
            $table->dropColumn(['observations', 'presentation', 'biometrie', 'placenta', 'liquide_amniotique', 'compte_rendu']);
        });
    }
};
