<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('supplier_id')->nullable()->constrained('suppliers')->onDelete('set null');
            $table->string('reference')->unique();
            $table->string('statut')->default('brouillon'); // brouillon, valide, recu, annule
            $table->date('date_commande');
            $table->date('date_reception')->nullable();
            $table->decimal('total_ht', 12, 2)->default(0);
            $table->decimal('total_ttc', 12, 2)->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('personnel_id')->nullable()->constrained('personnel')->onDelete('set null');
            $table->foreignId('etablissement_id')->nullable()->constrained('etablissements')->onDelete('cascade');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_orders');
    }
};
