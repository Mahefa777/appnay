<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medical_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->unsignedBigInteger('consultation_id')->nullable();
            $table->unsignedBigInteger('doctor_id')->nullable();
            $table->string('title');
            $table->enum('document_type', ['xray', 'mri', 'lab_result', 'prescription', 'other']);
            $table->string('file_path');
            $table->text('notes')->nullable();
            $table->timestamp('uploaded_at')->useCurrent();
            $table->timestamps();

            // Foreign keys
            // $table->foreign('consultation_id')->references('id')->on('consultations')->nullOnDelete();
            // $table->foreign('doctor_id')->references('id')->on('doctors')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medical_documents');
    }
};