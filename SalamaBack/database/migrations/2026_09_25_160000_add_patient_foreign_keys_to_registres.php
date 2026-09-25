<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Les tables registre_pf et registre_cpn_echo disposent déjà d'une colonne
     * patient_id mais sans clé étrangère vers patients. On l'ajoute pour que
     * la sélection d'un patient existant soit reliably encadrée par la base.
     */
    public function up(): void
    {
        $this->addForeignKey('registre_pf');
        $this->addForeignKey('registre_cpn_echo');
    }

    public function down(): void
    {
        $this->dropForeignKey('registre_pf');
        $this->dropForeignKey('registre_cpn_echo');
    }

    private function addForeignKey(string $table): void
    {
        if (!Schema::hasTable($table) || !Schema::hasColumn($table, 'patient_id')) {
            return;
        }

        if ($this->hasForeignKey($table)) {
            return;
        }

        Schema::table($table, function (Blueprint $blueprint) use ($table) {
            $blueprint->foreign('patient_id')
                ->references('id')
                ->on('patients')
                ->onDelete('set null');
        });
    }

    private function dropForeignKey(string $table): void
    {
        if (!Schema::hasTable($table) || !$this->hasForeignKey($table)) {
            return;
        }

        Schema::table($table, function (Blueprint $blueprint) use ($table) {
            $blueprint->dropForeign($this->foreignKeyName($table));
        });
    }

    private function hasForeignKey(string $table): bool
    {
        $rows = DB::select(
            'SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
               AND CONSTRAINT_TYPE = ?',
            [$table, 'FOREIGN KEY']
        );

        $expected = $this->foreignKeyName($table);

        foreach ($rows as $row) {
            $name = (string) ($row->CONSTRAINT_NAME ?? $row->constraint_name ?? '');
            if ($name === $expected) {
                return true;
            }
        }

        return false;
    }

    private function foreignKeyName(string $table): string
    {
        return "{$table}_patient_id_foreign";
    }
};
