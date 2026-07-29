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
        if (Schema::hasColumn('consultations', 'antecedent')) {
            Schema::table('consultations', function (Blueprint $table) {
                $table->dropColumn('antecedent');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (!Schema::hasColumn('consultations', 'antecedent')) {
            Schema::table('consultations', function (Blueprint $table) {
                $table->text('antecedent')->nullable()->comment('Antécédents médicaux détaillés');
            });
        }
    }
};
