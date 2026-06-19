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
        Schema::table('traitements_patients', function (Blueprint $table) {
            $table->string('glycemie', 10)->nullable()->after('fc');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('traitements_patients', function (Blueprint $table) {
            $table->dropColumn('glycemie');
        });
    }
};
