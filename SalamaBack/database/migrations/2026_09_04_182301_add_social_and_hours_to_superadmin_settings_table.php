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
        Schema::table('superadmin_settings', function (Blueprint $table) {
            $table->string('facebook_url', 500)->nullable()->after('site_web');
            $table->string('whatsapp_number', 50)->nullable()->after('telephone_support');
            $table->string('heures_support', 255)->nullable()->default('Lundi - Vendredi: 08h00 - 17h00')->after('whatsapp_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('superadmin_settings', function (Blueprint $table) {
            $table->dropColumn(['facebook_url', 'whatsapp_number', 'heures_support']);
        });
    }
};
