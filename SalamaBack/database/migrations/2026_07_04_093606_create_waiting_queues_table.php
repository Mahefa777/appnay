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
        Schema::create('waiting_queues', function (Blueprint $table) {
            $table->id();
            $table->foreignId('etablissement_id')->constrained('etablissements')->cascadeOnDelete();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->foreignId('department_id')->nullable()->constrained('departments')->nullOnDelete();
            
            $table->string('ticket_number');
            $table->enum('priority', ['normal', 'urgence'])->default('normal');
            $table->enum('status', ['en_attente', 'en_consultation', 'termine', 'annule'])->default('en_attente');
            
            $table->text('notes')->nullable();
            
            // To easily reset numbers each day, we can store the date part
            $table->date('date_queue');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('waiting_queues');
    }
};
