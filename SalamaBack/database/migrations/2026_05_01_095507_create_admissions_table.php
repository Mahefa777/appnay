<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->foreignId('doctor_id')->constrained('doctors')->cascadeOnDelete();
            $table->unsignedBigInteger('department_id')->nullable();
            $table->dateTime('admission_date');
            $table->dateTime('discharge_date')->nullable();
            $table->string('room_number', 50)->nullable();
            $table->string('bed_number', 50)->nullable();
            $table->text('reason');
            $table->enum('status', ['admitted', 'discharged', 'transferred'])->default('admitted');
            $table->text('notes')->nullable();
            $table->timestamps();

            // Foreign key
            // $table->foreign('department_id')->references('id')->on('departments')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('admissions');
    }
};