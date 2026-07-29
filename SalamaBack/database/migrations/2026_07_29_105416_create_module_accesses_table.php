<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('module_accesses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subscription_plan_id')->constrained('subscription_plans')->onDelete('cascade');
            $table->string('module_key'); // e.g., 'pharmacy', 'waiting_queue', 'medical_documents', 'multi_location'
            $table->string('module_name'); // Display name
            $table->string('module_category')->nullable(); // 'core', 'medical', 'pharmacy', 'admin', etc.
            $table->boolean('is_enabled')->default(true);
            $table->boolean('is_core')->default(false);
            $table->text('description')->nullable();
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['subscription_plan_id', 'module_key']);
            $table->index('module_key');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('module_accesses');
    }
};