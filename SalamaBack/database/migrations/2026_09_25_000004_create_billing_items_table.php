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
        Schema::create('billing_items', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('etablissement_id');
            $table->unsignedBigInteger('session_id');
            $table->unsignedBigInteger('patient_id');
            $table->unsignedBigInteger('service_id')->nullable();
            $table->string('source_type'); // morph: App\Models\Consultation, App\Models\AnalyseRegistreExamen, etc.
            $table->unsignedBigInteger('source_id');
            $table->string('source_event')->nullable();
            $table->string('label');
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_price', 12, 2);
            $table->decimal('total_amount', 12, 2);
            $table->enum('status', ['pending', 'invoiced', 'paid', 'cancelled'])->default('pending');
            $table->boolean('is_free')->default(false);
            $table->text('free_reason')->nullable();
            $table->unsignedBigInteger('free_authorized_by')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('cancelled_by')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('etablissement_id')->references('id')->on('etablissements')->cascadeOnDelete();
            $table->foreign('session_id')->references('id')->on('care_sessions')->cascadeOnDelete();
            $table->foreign('patient_id')->references('id')->on('patients')->cascadeOnDelete();
            $table->foreign('service_id')->references('id')->on('services')->nullOnDelete();

            $table->unique(['etablissement_id', 'source_type', 'source_id', 'source_event'], 'billing_source_unique');
            $table->index(['session_id', 'status']);
            $table->index(['etablissement_id', 'patient_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('billing_items');
    }
};
