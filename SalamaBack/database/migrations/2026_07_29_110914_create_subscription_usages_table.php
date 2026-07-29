<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('subscription_usages')) { return; }
        Schema::create('subscription_usages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subscription_id')->constrained('subscriptions')->onDelete('cascade');
            $table->string('metric_key'); // patients_count, staff_count, storage_mb, api_calls, etc.
            $table->string('metric_name');
            $table->unsignedInteger('value')->default(0);
            $table->dateTime('period_start');
            $table->dateTime('period_end');
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->unique(['subscription_id', 'metric_key', 'period_start', 'period_end'], 'sub_usage_unique');
            $table->index(['subscription_id', 'metric_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_usages');
    }
};