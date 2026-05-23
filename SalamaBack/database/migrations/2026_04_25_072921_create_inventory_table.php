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
        Schema::create('inventory', function (Blueprint $table) {
            $table->id();
            $table->string('item_name');
            $table->string('category');
            $table->text('description')->nullable();
            $table->integer('quantity')->default(0);
            $table->integer('min_threshold')->default(10);
            $table->integer('max_threshold')->nullable();
            $table->string('unit')->default('units'); // pieces, boxes, bottles, etc.
            $table->decimal('unit_price', 8, 2)->nullable();
            $table->string('supplier')->nullable();
            $table->string('sku')->nullable()->unique();
            $table->date('last_restocked')->nullable();
            $table->enum('status', ['in_stock', 'low_stock', 'out_of_stock'])->default('in_stock');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inventory');
    }
};
