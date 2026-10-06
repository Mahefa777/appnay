// Audit QA 2026-10-04 - Tests de securite API (lecture seule des identifiants)
import { execFileSync } from 'node:child_process';

const BACK = 'D:\\www\\Rossini\\SalamaBack';
const API = 'http://127.0.0.1:8000/api';
const ETAB_QA = 9;

const php = (code) =>
  execFileSync('php', ['artisan', 'tinker', `--execute=${code}`], { cwd: BACK, encoding: 'utf8' }).trim();

const tokens = JSON.parse(
  php(
    `echo json_encode(['etab'=>\\App\\Models\\Etablissement::find(${ETAB_QA})?->token_permanent,` +
      `'med'=>\\App\\Models\\Personnel::where('etablissement_id',${ETAB_QA})->where('poste','medecin')->where('is_active',1)->value('api_token'),` +
      `'adm'=>\\App\\Models\\Personnel::where('etablissement_id',${ETAB_QA})->where('poste','admin')->where('is_active',1)->value('api_token')]);`
  )
);

const R = { pass: [], fail: [], info: [] };
const say = (t) => console.log(`\n=== ${t} ===`);

async function call(label, path, { headers = {}, method = 'GET', body = null } = {}) {
  const t0 = performance.now();
  let r, text = '';
  try {
    r = await fetch(API + path, {
      method,
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
      redirect: 'manual',
    });
    text = await r.text();
  } catch (e) {
    console.log(`[NET-ERR] ${label.padEnd(50)} ${e.message}`);
    R.fail.push({ label, note: 'erreur reseau: ' + e.message });
    return { status: 0, text: '' };
  }
  const ms = Math.round(performance.now() - t0);
  console.log(`[${String(r.status).padEnd(3)}] ${String(ms).padStart(5)}ms  ${label.padEnd(48)} ${text.replace(/\s+/g, ' ').slice(0, 160)}`);
  return { status: r.status, text, headers: r.headers, ms };
}

const ok = (cond, label, note = '') => {
  (cond ? R.pass : R.fail).push({ label, note });
  console.log(`   -> ${cond ? 'OK   ' : 'ECHEC'} ${label}${note ? ' :: ' + note : ''}`);
};

// ---------------------------------------------------------------- A
say('A. ACCES ANONYME (aucun jeton)');
const anonPaths = ['patients', 'consultations', 'medicines', 'dashboard/stats', 'registre-pf', 'stats/overview',
  'billing/catalog', 'admin/parametres', 'admin/utilisateurs', 'personnel', 'notifications', 'materiel',
  'admin/transactions', 'financial-audit-logs', 'rdv', 'invoices', 'payments', 'care-sessions'];
for (const p of anonPaths) {
  const { status } = await call('GET /' + p, '/' + p);
  ok(status === 401 || status === 403, `anonyme refuse sur /${p}`, `statut recu ${status}`);
}
{ const { status } = await call('GET /platform/info (route publique prevue)', '/platform/info');
  ok(status === 200, 'route publique /platform/info accessible', 'statut ' + status); }
// ---------------------------------------------------------------- B
say('B. CONTORNEMENT : faux jeton + en-tete X-Etablissement-Id');
for (const etid of ['1', '5', '9']) {
  for (const p of ['patients', 'consultations', 'medicines', 'dashboard/stats']) {
    const { status } = await call(`GET /${p} X-Etab:${etid} + faux jeton`, `/${p}`,
      { headers: { 'X-Etablissement-Id': etid, Authorization: 'Bearer jeton-bidon-123' } });
    ok(status === 401 || status === 403, `faux jeton refuse /${p} (X-Etab:${etid})`, `statut ${status}`);
  }
}
{ const { status } = await call('GET /admin/parametres X-Etab:5 + faux jeton', '/admin/parametres',
    { headers: { 'X-Etablissement-Id': '5', Authorization: 'Bearer jeton-bidon-123' } });
  ok(status === 401 || status === 403, 'parametres refuses sans jeton', 'statut ' + status); }

// ---------------------------------------------------------------- C
say('C. JETON ETABLISSEMENT QA (id=9)');
if (!tokens.etab) console.log('  (aucun token_permanent pour l etablissement QA)');
const etabH = tokens.etab ? { Authorization: `Bearer ${tokens.etab}`, 'X-Etablissement-Id': String(ETAB_QA) } : {};
for (const p of ['patients', 'consultations', 'medicines', 'dashboard/stats', 'registre-pf', 'stats/overview',
  'notifications', 'etablissement/modules']) {
  const { status } = await call('GET /' + p, '/' + p, { headers: etabH });
  R.info.push(`jeton etab QA /${p} -> ${status}`);
}
if (tokens.etab) {
  const { status } = await call('GET /patients jeton QA + X-Etab:1', '/patients',
    { headers: { Authorization: `Bearer ${tokens.etab}`, 'X-Etablissement-Id': '1' } });
  ok(status === 403, 'traversee inter-etablissement refusee', 'statut ' + status);
}

// ---------------------------------------------------------------- D
say('D. JETONS PERSONNEL QA');
for (const [role, tok] of [['medecin', tokens.med], ['admin', tokens.adm]]) {
  if (!tok) { console.log(`  (pas de jeton personnel ${role})`); continue; }
  const h = { Authorization: `Bearer ${tok}`, 'X-Personnel-Token': tok };
  console.log(`-- role ${role} --`);
  const me = await call('GET /personnel/me', '/personnel/me', { headers: h });
  ok(me.status === 200, `${role}: /personnel/me`, 'statut ' + me.status);
  for (const p of ['/admin/parametres', '/billing/catalog', '/admin/utilisateurs', '/financial-audit-logs', '/admin/transactions']) {
    const { status } = await call(`GET ${p} (${role})`, p, { headers: h });
    if (role === 'admin') ok(status === 200, `admin autorise ${p}`, 'statut ' + status);
    else ok(status === 403, `medecin refuse ${p}`, 'statut ' + status);
  }
  await call(`GET /patients (${role})`, '/patients', { headers: h });
}

// ---------------------------------------------------------------- E
say('E. CORS');
for (const origin of ['https://site-malveillant.example', 'http://localhost:5173', 'http://localhost:3000']) {
  const r = await fetch(API + '/patients', { headers: { Origin: origin } });
  const acao = r.headers.get('access-control-allow-origin');
  console.log(`  origine ${origin.padEnd(36)} ACAO=${acao ?? '(absent)'}`);
  if (origin.startsWith('https://site-malveillant')) ok(!acao, 'origine non listee sans ACAO', String(acao));
  else ok(acao === origin, `origine autorisee ${origin}`, String(acao));
}
console.log(`\n=== RESUME : ${R.pass.length} OK / ${R.fail.length} echecs ===`);
if (R.fail.length) { console.log('ECHECS:'); R.fail.forEach((f) => console.log('  - ' + f.label + (f.note ? ' :: ' + f.note : ''))); }