<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Table déjà créée par la migration 2026_07_29_110914 (même nom) :
        // sans cette garde, une base neuve — MySQL comme SQLite — échoue avec
        // « table subscription_usages already exists ».
        if (Schema::hasTable('subscription_usages')) {
            return;
        }

        Schema::create('subscription_usages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subscription_id')->constrained('subscriptions')->onDelete('cascade');
            $table->string('metric_key'); // patients, staff, storage_mb, api_calls, etc.
            $table->string('metric_name');
            $table->unsignedBigInteger('value')->default(0);
            $table->timestamp('period_start');
            $table->timestamp('period_end');
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->unique(['subscription_id', 'metric_key', 'period_start'], 'sub_usage_unique');
            $table->index(['subscription_id', 'period_start']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscription_usages');
    }
};