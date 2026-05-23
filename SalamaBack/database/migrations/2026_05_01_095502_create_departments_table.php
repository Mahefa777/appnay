<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedBigInteger('head_doctor_id')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            // Note: head_doctor_id is a foreign key to doctors, but since doctors is already created,
            // we will need a separate migration or just add it if doctors exist.
            // $table->foreign('head_doctor_id')->references('id')->on('doctors')->nullOnDelete();
        });

        // Add department_id to doctors table
        Schema::table('doctors', function (Blueprint $table) {
            $table->unsignedBigInteger('department_id')->nullable()->after('specialty');
            // $table->foreign('department_id')->references('id')->on('departments')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('doctors', function (Blueprint $table) {
            // $table->dropForeign(['department_id']);
            $table->dropColumn('department_id');
        });
        Schema::dropIfExists('departments');
    }
};