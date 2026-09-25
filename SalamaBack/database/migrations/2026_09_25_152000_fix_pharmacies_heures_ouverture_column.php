<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * La colonne heures_ouverture contient le planning JSON des 7 jours
     * (environ 400 caractères), ce qui dépasse une colonne VARCHAR(255).
     * On l'élargit en LONGTEXT pour rester compatible avec les bases déjà
     * installées (et on ne touche pas aux bases déjà en JSON/TEXT).
     */
    public function up(): void
    {
        if (!Schema::hasTable('pharmacies') || !Schema::hasColumn('pharmacies', 'heures_ouverture')) {
            return;
        }

        if (in_array($this->columnType(), ['json', 'text', 'mediumtext', 'longtext'], true)) {
            return;
        }

        Schema::table('pharmacies', function (Blueprint $table) {
            $table->longText('heures_ouverture')->nullable()->change();
        });
    }

    /**
     * Restaure une colonne VARCHAR uniquement si les données existantes
     * tiennent dans 255 caractères (sinon on laisse la colonne élargie
     * plutôt que de tronquer le planning des pharmacies).
     */
    public function down(): void
    {
        if (!Schema::hasTable('pharmacies') || !Schema::hasColumn('pharmacies', 'heures_ouverture')) {
            return;
        }

        $maxLength = (int) DB::table('pharmacies')->max(DB::raw('CHAR_LENGTH(heures_ouverture)'));
        if ($maxLength > 255) {
            return;
        }

        Schema::table('pharmacies', function (Blueprint $table) {
            $table->string('heures_ouverture', 255)->nullable()->change();
        });
    }

    /**
     * Type SQL actuel de la colonne, normalisé en minuscules.
     */
    private function columnType(): string
    {
        $driver = DB::connection()->getDriverName();

        if ($driver === 'mysql') {
            $row = DB::selectOne(
                'SELECT DATA_TYPE FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
                ['pharmacies', 'heures_ouverture']
            );

            return strtolower((string) ($row->DATA_TYPE ?? $row->data_type ?? ''));
        }

        if ($driver === 'sqlite') {
            foreach (DB::select("PRAGMA table_info('pharmacies')") as $column) {
                if (($column->name ?? null) === 'heures_ouverture') {
                    return strtolower((string) $column->type);
                }
            }
        }

        return '';
    }
};
