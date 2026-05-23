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
        Schema::table('consultations', function (Blueprint $table) {
            // Check if columns don't exist before adding them
            if (!Schema::hasColumn('consultations', 'hdm')) {
                $table->text('hdm')->nullable()->comment('Histoire de la maladie');
            }
            if (!Schema::hasColumn('consultations', 'cat')) {
                $table->string('cat', 255)->nullable()->comment('CAT');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('consultations', function (Blueprint $table) {
            if (Schema::hasColumn('consultations', 'hdm')) {
                $table->dropColumn('hdm');
            }
            if (Schema::hasColumn('consultations', 'cat')) {
                $table->dropColumn('cat');
            }
        });
    }
};
