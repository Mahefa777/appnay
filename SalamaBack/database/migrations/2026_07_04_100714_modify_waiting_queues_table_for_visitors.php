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
        Schema::table('waiting_queues', function (Blueprint $table) {
            $table->dropForeign(['patient_id']);
            $table->unsignedBigInteger('patient_id')->nullable()->change();
            $table->foreign('patient_id')->references('id')->on('patients')->nullOnDelete();
            
            $table->string('visitor_name')->nullable()->after('patient_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('waiting_queues', function (Blueprint $table) {
            $table->dropColumn('visitor_name');
            $table->dropForeign(['patient_id']);
            $table->unsignedBigInteger('patient_id')->nullable(false)->change();
            $table->foreign('patient_id')->references('id')->on('patients')->cascadeOnDelete();
        });
    }
};
