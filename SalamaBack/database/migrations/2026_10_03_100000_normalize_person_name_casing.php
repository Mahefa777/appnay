<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Normalise la casse des noms de personnes déjà enregistrés.
 *
 * Convention : nom en MAJUSCULES, prénom en capitales (les mots suivants
 * restant en minuscules, ex. "mahefa andrian" -> "ANDRIAN Mahefa").
 *
 * Les tables/colonnes absentes sur une base donnée sont ignorées afin que la
 * migration reste exécutable sur tous les environnements.
 */
return new class extends Migration
{
    /** Tables => [colonnes à normaliser, mode] */
    private array $targets = [
        'patients'     => ['nom' => 'upper', 'prenom' => 'title'],
        'personnel'    => ['nom' => 'upper', 'prenom' => 'title'],
        'utilisateurs' => ['nom' => 'upper', 'prenom' => 'title'],
        'staff'        => ['first_name' => 'title', 'last_name' => 'upper'],
        'users'        => ['name' => 'title'],
        'doctors'      => ['name' => 'title'],
    ];

    private function apply(string $mode, string $value): string
    {
        $clean = preg_replace('/\s+/u', ' ', trim($value));

        return $mode === 'upper'
            ? mb_strtoupper($clean, 'UTF-8')
            : mb_convert_case($clean, MB_CASE_TITLE, 'UTF-8');
    }

    public function up(): void
    {
        foreach ($this->targets as $table => $fields) {
            if (! Schema::hasTable($table)) {
                continue;
            }

            $existing = array_values(array_intersect(Schema::getColumnListing($table), array_keys($fields)));

            foreach ($existing as $column) {
                DB::table($table)
                    ->whereNotNull($column)
                    ->where($column, '!=', '')
                    ->orderBy('id')
                    ->chunk(200, function ($rows) use ($table, $column, $fields) {
                        foreach ($rows as $row) {
                            $old  = (string) $row->$column;
                            $new  = $this->apply($fields[$column], $old);

                            if ($new !== $old) {
                                DB::table($table)->where('id', $row->id)->update([$column => $new]);
                            }
                        }
                    });
            }
        }
    }

    public function down(): void
    {
        // Non réversible : la casse d'origine est perdue.
    }
};
