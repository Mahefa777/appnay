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
        Schema::create('care_sessions', function (Blueprint $table) {
            $table->id();
            $table->string('session_number')->unique();
            $table->unsignedBigInteger('etablissement_id');
            $table->unsignedBigInteger('patient_id');
            $table->unsignedBigInteger('opened_by')->nullable(); // personnel.id
            $table->enum('status', ['open', 'ready_to_bill', 'closed', 'cancelled'])->default('open');
            $table->timestamp('opened_at')->useCurrent();
            $table->timestamp('ready_to_bill_at')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('notes')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('etablissement_id')->references('id')->on('etablissements')->cascadeOnDelete();
            $table->foreign('patient_id')->references('id')->on('patients')->cascadeOnDelete();
            $table->foreign('opened_by')->references('id')->on('personnel')->nullOnDelete();

            $table->index(['etablissement_id', 'patient_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('care_sessions');
    }
};
