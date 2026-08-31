<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("ALTER TABLE personnel MODIFY COLUMN poste ENUM('admin','gerant','medecin','docteur','infirmiere','pharmacien','responsable') NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("ALTER TABLE personnel MODIFY COLUMN poste ENUM('admin','gerant','medecin','docteur','infirmiere','pharmacien') NOT NULL");
    }
};
