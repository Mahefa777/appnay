<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('traitements', 'created_by')) { return; }

        $fkExists = $this->hasForeignKey('traitements');
        Schema::table('traitements', function (Blueprint $table) use ($fkExists) {
            if ($fkExists) {
                $table->dropForeign(['created_by']);
            }
            $table->foreign('created_by')->references('id')->on('personnel')->onDelete('set null');
        });
    }

    private function hasForeignKey(string $table): bool
    {
        $rows = DB::select("PRAGMA foreign_key_list({$table})");

        $expected = 'traitements_created_by_foreign';

        foreach ($rows as $row) {
            $name = $row->sql ?? '';
            if (str_contains($name, $expected)) {
                return true;
            }
        }

        return false;
    }

    public function down(): void
    {
        Schema::table('traitements', function (Blueprint $table) {
            $table->dropForeign(['created_by']);
            $table->foreign('created_by')->references('id')->on('users')->onDelete('set null');
        });
    }
};
