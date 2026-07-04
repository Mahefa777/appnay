<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('medicine_id')->constrained('medicines')->onDelete('cascade');
            $table->string('type'); // entree, sortie, ajustement, commande, transfert, inventaire, dispensation
            $table->integer('quantite');
            $table->integer('stock_avant');
            $table->integer('stock_apres');
            $table->string('motif')->nullable();
            $table->nullableMorphs('reference'); // polymorphic link to purchase_order, dispensation, transfer, etc.
            $table->foreignId('personnel_id')->nullable()->constrained('personnel')->onDelete('set null');
            $table->foreignId('etablissement_id')->nullable()->constrained('etablissements')->onDelete('cascade');
            $table->timestamps();

            $table->index(['medicine_id', 'created_at']);
            $table->index(['type', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
