<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Support\Roles;

/**
 * Uniformise les rôles sur les 5 rôles canoniques de l'application :
 * admin (gérant), medecin, infirmier, sagefemme, pharmacien.
 *
 * - `personnel.poste`  : gerant/responsable -> admin, docteur -> medecin,
 *                        infirmiere -> infirmier
 * - `utilisateurs.role`: secretaire -> infirmier, laborantin -> pharmacien
 *
 * L'énum est élargi d'abord, les données sont normalisées, puis l'énum est
 * restreint : cela évite toute erreur de troncature sur les lignes existantes.
 */
return new class extends Migration
{
    /** Mapping appliqué à la table `personnel`. */
    private const POSTE_MAP = [
        'gerant'      => Roles::ADMIN,
        'responsable' => Roles::ADMIN,
        'docteur'     => Roles::MEDECIN,
        'infirmiere'  => Roles::INFIRMIER,
    ];

    /** Mapping appliqué à la table `utilisateurs`. */
    private const ROLE_MAP = [
        'secretaire' => Roles::INFIRMIER,
        'laborantin' => Roles::PHARMACIEN,
    ];

    /** Les 5 rôles canoniques, au format d'un ENUM MySQL. */
    private const CANONICAL_ENUM = "'admin','medecin','infirmier','sagefemme','pharmacien'";

    public function up(): void
    {
        // 1. Élargissement de l'énum : il doit contenir les nouvelles valeurs
        //    AVANT la mise à jour des lignes, sinon MySQL tronque silencieusement.
        if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            DB::statement('ALTER TABLE personnel MODIFY COLUMN poste ENUM(' . self::CANONICAL_ENUM . ') NOT NULL');
        }

        if (Schema::hasTable('utilisateurs')) {
            if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
                DB::statement('ALTER TABLE utilisateurs MODIFY COLUMN role ENUM(' . self::CANONICAL_ENUM . ") NOT NULL DEFAULT 'infirmier'");
            }
        }

        // 2. Normalisation des données existantes
        foreach (self::POSTE_MAP as $ancien => $nouveau) {
            DB::table('personnel')->where('poste', $ancien)->update(['poste' => $nouveau]);
        }

        if (Schema::hasTable('utilisateurs')) {
            foreach (self::ROLE_MAP as $ancien => $nouveau) {
                DB::table('utilisateurs')->where('role', $ancien)->update(['role' => $nouveau]);
            }
        }
    }

    public function down(): void
    {
        // Retour à l'énum historique. Les rôles canoniques sans équivalent
        // direct sont ramenés au rôle soignant le plus proche.
        if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {

            DB::statement("ALTER TABLE personnel MODIFY COLUMN poste ENUM('admin','gerant','medecin','docteur','infirmiere','pharmacien','responsable') NOT NULL");

        }
        DB::table('personnel')->where('poste', Roles::SAGEFEMME)->update(['poste' => 'infirmiere']);

        if (Schema::hasTable('utilisateurs')) {
            if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {

                DB::statement("ALTER TABLE utilisateurs MODIFY COLUMN role ENUM('admin','medecin','infirmier','secretaire','laborantin') NOT NULL DEFAULT 'secretaire'");

            }
            DB::table('utilisateurs')->where('role', Roles::SAGEFEMME)->update(['role' => 'secretaire']);
        }
    }
};