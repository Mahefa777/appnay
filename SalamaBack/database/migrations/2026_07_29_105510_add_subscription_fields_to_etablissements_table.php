<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('etablissements', function (Blueprint $table) {
            $table->foreignId('current_subscription_id')->nullable()->constrained('subscriptions')->onDelete('set null')->after('code_etablissement');
            $table->enum('subscription_status', ['none', 'trial', 'active', 'past_due', 'cancelled', 'expired'])->default('none')->after('current_subscription_id');
            $table->timestamp('trial_ends_at')->nullable()->after('subscription_status');
            $table->unsignedInteger('trial_days_used')->default(0)->after('trial_ends_at');
        });
    }

    public function down(): void
    {
        Schema::table('etablissements', function (Blueprint $table) {
            $table->dropForeign(['current_subscription_id']);
            $table->dropColumn([
                'current_subscription_id',
                'subscription_status',
                'trial_ends_at',
                'trial_days_used'
            ]);
        });
    }
};