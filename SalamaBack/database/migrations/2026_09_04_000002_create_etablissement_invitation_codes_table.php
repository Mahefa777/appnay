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
        Schema::create('etablissement_invitation_codes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('etablissement_id')->constrained('etablissements')->onDelete('cascade');
            $table->foreignId('created_by')->nullable()->constrained('personnel')->onDelete('set null');
            $table->string('code', 32)->unique();
            $table->string('label', 150)->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->unsignedInteger('max_usages')->nullable(); // null = illimité
            $table->unsignedInteger('usages_count')->default(0);
            $table->timestamp('last_used_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['etablissement_id', 'is_active']);
            $table->index('code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('etablissement_invitation_codes');
    }
};
