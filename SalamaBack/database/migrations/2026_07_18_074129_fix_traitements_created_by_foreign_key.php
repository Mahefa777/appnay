<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('traitements', 'created_by')) { return; }
        $fkExists = !empty(DB::select("SELECT 1 FROM information_schema.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'traitements' AND CONSTRAINT_NAME = 'traitements_created_by_foreign' AND CONSTRAINT_TYPE = 'FOREIGN KEY'", [DB::getDatabaseName()]));
        Schema::table('traitements', function (Blueprint $table) use ($fkExists) {
            if ($fkExists) {
                $table->dropForeign(['created_by']);
            }
            $table->foreign('created_by')->references('id')->on('personnel')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('traitements', function (Blueprint $table) {
            $table->dropForeign(['created_by']);
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
        });
    }
};
