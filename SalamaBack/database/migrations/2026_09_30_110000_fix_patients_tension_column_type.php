<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * La tension artérielle se saisit « 12/8 » (ou « 120/80 ») : c'est un texte,
 * pas un nombre. Le schéma de référence (`database/mysql-schema.sql`) et les
 * règles de validation (`nullable|string|max:50` dans `Patient` et
 * `Consultation`) le prévoient ainsi, et `consultations.tension` est déjà un
 * VARCHAR(50) — mais certaines bases installées se sont retrouvées avec un
 * `patients.tension` DECIMAL(5,2), ce qui rend toute saisie « 12/8 » impossible
 * (SQLSTATE[HY000] 1366) et pousse le code à jeter silencieusement la valeur.
 *
 * On aligne donc la colonne sur le schéma attendu. Les valeurs décimales déjà
 * présentes sont converties en texte (« 12.00 » → « 12 ») : aucune perte.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('patients') || !Schema::hasColumn('patients', 'tension')) {
            return;
        }

        if ($this->columnType() !== 'decimal') {
            return;
        }

        Schema::table('patients', function (Blueprint $table) {
            $table->string('tension', 50)
                ->nullable()
                ->default(null)
                ->comment('Tension artérielle (ex: 12/8)')
                ->change();
        });

        // Les anciennes valeurs décimales deviennent « 12.00 » : on retire la
        // partie décimale nulle pour retrouver la saisie d'origine.
        DB::table('patients')
            ->whereNotNull('tension')
            ->where('tension', 'like', '%.00')
            ->update(['tension' => DB::raw('LEFT(tension, CHAR_LENGTH(tension) - 3)')]);
    }

    /**
     * Repasse en DECIMAL(5,2). Les valeurs non numériques (« 12/8 ») ne peuvent
     * pas être converties : elles sont remises à null pour ne pas bloquer le
     * rollback en mode strict.
     */
    public function down(): void
    {
        if (!Schema::hasTable('patients') || !Schema::hasColumn('patients', 'tension')) {
            return;
        }

        // Les saisies libres (« 12/8 ») n'ont pas d'équivalent décimal : elles
        // sont remises à null pour que le rollback passe en mode strict.
        DB::table('patients')
            ->whereRaw("tension IS NOT NULL AND tension NOT REGEXP '^[0-9]+([.,][0-9]{1,2})?\$'")
            ->update(['tension' => null]);

        DB::table('patients')
            ->whereNotNull('tension')
            ->update(['tension' => DB::raw("REPLACE(tension, ',', '.')")]);

        Schema::table('patients', function (Blueprint $table) {
            $table->decimal('tension', 5, 2)->nullable()->default(null)->change();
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
                ['patients', 'tension']
            );

            return strtolower((string) ($row->DATA_TYPE ?? $row->data_type ?? ''));
        }

        if ($driver === 'sqlite') {
            foreach (DB::select("PRAGMA table_info('patients')") as $column) {
                if (($column->name ?? null) === 'tension') {
                    return strtolower((string) $column->type);
                }
            }
        }

        return '';
    }
};
