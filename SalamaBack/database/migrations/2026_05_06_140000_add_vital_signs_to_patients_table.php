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
        Schema::table('patients', function (Blueprint $table) {
            // Check if columns don't exist before adding them
            if (!Schema::hasColumn('patients', 'tension')) {
                $table->string('tension', 50)->nullable()->comment('Tension artérielle (ex: 120/80)');
            }
            if (!Schema::hasColumn('patients', 'temperature')) {
                $table->decimal('temperature', 5, 2)->nullable()->comment('Température corporelle en °C');
            }
            if (!Schema::hasColumn('patients', 'spo2')) {
                $table->decimal('spo2', 5, 2)->nullable()->comment('Saturation en oxygène (SPO2) en %');
            }
            if (!Schema::hasColumn('patients', 'fc')) {
                $table->integer('fc')->nullable()->comment('Fréquence cardiaque (FC) en bpm');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            if (Schema::hasColumn('patients', 'tension')) {
                $table->dropColumn('tension');
            }
            if (Schema::hasColumn('patients', 'temperature')) {
                $table->dropColumn('temperature');
            }
            if (Schema::hasColumn('patients', 'spo2')) {
                $table->dropColumn('spo2');
            }
            if (Schema::hasColumn('patients', 'fc')) {
                $table->dropColumn('fc');
            }
        });
    }
};
