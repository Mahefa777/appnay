/** QA T02b — Diagnostic precis : quel en-tete ouvre l'acces ? */
import { req, log, login, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');

const scenarios = [
  ['AUCUN header', {}],
  ['X-Etablissement-Id=9 seul (etab QA)', { etabId: 9 }],
  ['X-Etablissement-Id=1 seul (AUTRE etab)', { etabId: 1 }],
  ['Token personnel seul (sans etabId)', { token: s.staffToken }],
  ['Token personnel + etabId=9', { token: s.staffToken, etabId: 9 }],
  ['Token personnel + etabId=1 (AUTRE)', { token: s.staffToken, etabId: 1 }],
  ['Token etablissement seul', { token: s.etabToken }],
  ['Token etab + etabId=1 (AUTRE)', { token: s.etabToken, etabId: 1 }],
  ['Faux token bearer + etabId=9', { token: 'faux-token-xyz', etabId: 9 }],
];

for (const path of ['/patients', '/consultations', '/dashboard/stats', '/medicines', '/admin/parametres']) {
  log(`\n===== ${path} =====`);
  for (const [label, opts] of scenarios) {
    const r = await req('GET', path, opts);
    const j = r.json || {};
    // Compte d'enregistrementsnus
    let n = '-';
    if (Array.isArray(j.data)) n = j.data.length;
    else if (Array.isArray(j.data?.patients)) n = j.data.patients.length;
    else if (Array.isArray(j.data?.data)) n = j.data.data.length;
    else if (j.data && typeof j.data.total_patients !== 'undefined') n = 'stats:' + j.data.total_patients;
    else if (j.data?.etablissement_id) n = 'etab_id:' + j.data.etablissement_id;
    log(`  ${String(r.status).padEnd(4)} n=${String(n).padEnd(16)} ${label}`);
  }
}

log('\n===== verify-token : methode correcte =====');
for (const m of ['GET', 'POST']) {
  const r = await req(m, '/etablissement/verify-token', { token: s.etabToken, etabId: s.etabId });
  log(`  ${m} avec token valide -> ${r.status} ${truncate(r.text, 90)}`);
}
{
  const r = await req('GET', '/etablissement/verify-token', { token: 'faux', etabId: s.etabId });
  log(`  GET faux token -> ${r.status} ${truncate(r.text, 90)}`);
  const r2 = await req('GET', '/etablissement/verify-token', {});
  log(`  GET sans token -> ${r2.status} ${truncate(r2.text, 90)}`);
}

log('\n===== Modules etablissements =====');
{
  const r = await req('GET', '/etablissement/modules', { token: s.etabToken, etabId: s.etabId });
  log(`  /etablissement/modules -> ${r.status} ${truncate(r.text, 300)}`);
}