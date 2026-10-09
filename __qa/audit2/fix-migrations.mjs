// Correction QA-03 : rendre les migrations SQL MySQL-only sans effet sur SQLite
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = 'd:/www/Rossini/SalamaBack/database/migrations/';
const GUARD = `        if (!in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {\n            return;\n        }\n\n`;

// 1) Migrations 100 % ALTER ... MODIFY : garde complète dans up() et down()
const simpleFiles = [
    '2026_08_27_000001_add_responsable_to_personnel_poste_enum.php',
    '2026_09_25_000008_alter_invoices_status_enum.php',
];

for (const f of simpleFiles) {
    const path = DIR + f;
    let src = readFileSync(path, 'utf8');
    const before = src;

    // Idempotence : la garde peut déjà avoir été insérée lors d'une execution
    // precedente du script.
    if (src.includes('DB::getDriverName()')) {
        console.log(`DEJA TRAITE : ${f}`);
        continue;
    }

    src = src.replace(/public function up\(\): void\s*\r?\n\s*\{\r?\n/, (m) => m + GUARD);
    src = src.replace(/public function down\(\): void\s*\r?\n\s*\{\r?\n/, (m) => m + GUARD);

    if (src === before) {
        console.log(`ECHEC (motif introuvable) : ${f}`);
        continue;
    }
    writeFileSync(path, src, 'utf8');
    console.log(`OK : ${f}`);
}

// 2) unify_roles_enum : seules les lignes ALTER ... MODIFY sont protégées,
//    les UPDATE de normalisation des données restent exécutés partout.
{
    const path = DIR + '2026_10_02_090000_unify_roles_enum.php';
    let src = readFileSync(path, 'utf8');
    const before = src;
    const mysql = "in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)";

    // Traitement ligne par ligne : idempotent par conception, une ligne deja
    // enveloppee par un garde driver n'est pas re-traitee.
    const nl = src.includes('\r\n') ? '\r\n' : '\n';
    const lines = src.split(/\r?\n/);
    const out = [];
    let inGuard = false;
    let changed = 0;

    for (const line of lines) {
        const trimmed = line.trim();
        const indent = (line.match(/^\s*/) || [''])[0];

        if (trimmed.startsWith("if (in_array(DB::getDriverName()")) {
            inGuard = true;
            out.push(line);
            continue;
        }
        if (inGuard && trimmed === '}') {
            inGuard = false;
            out.push(line);
            continue;
        }
        if (!inGuard && /^DB::statement\(.*ALTER TABLE.*\);$/.test(trimmed)) {
            out.push(`${indent}if (${mysql}) {`);
            out.push(`${indent}    ${trimmed}`);
            out.push(`${indent}}`);
            changed++;
            continue;
        }
        out.push(line);
    }

    if (changed > 0) {
        writeFileSync(path, out.join(nl), 'utf8');
    }
    console.log(`${changed > 0 ? 'OK' : 'AUCUN CHANGEMENT'} : unify_roles_enum (${changed} ligne(s) protegee(s))`);
}