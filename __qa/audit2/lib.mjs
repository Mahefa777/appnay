// Audit QA 2026-10-04 - Tests fonctionnels (etablissement de test QA id=9)
import { execFileSync } from 'node:child_process';

const BACK = 'D:\\www\\Rossini\\SalamaBack';
const API = 'http://127.0.0.1:8000/api';
const ETAB_QA = 9;
const MARK = 'QA2610';

const php = (code) =>
  execFileSync('php', ['artisan', 'tinker', `--execute=${code}`], { cwd: BACK, encoding: 'utf8' }).trim();

const tokens = JSON.parse(php(
  `echo json_encode(['etab'=>\\App\\Models\\Etablissement::find(${ETAB_QA})?->token_permanent,` +
    `'med'=>\\App\\Models\\Personnel::where('etablissement_id',${ETAB_QA})->where('poste','medecin')->where('is_active',1)->value('api_token'),` +
    `'adm'=>\\App\\Models\\Personnel::where('etablissement_id',${ETAB_QA})->where('poste','admin')->where('is_active',1)->value('api_token')]);`
));

const H = { admin: { Authorization: `Bearer ${tokens.adm}`, 'X-Personnel-Token': tokens.adm },
            med: { Authorization: `Bearer ${tokens.med}`, 'X-Personnel-Token': tokens.med } };

const R = { pass: [], fail: [], warn: [] };
const say = (t) => console.log(`\n=== ${t} ===`);
const j = (t) => { try { return JSON.parse(t); } catch { return null; } };

async function call(label, path, { headers = H.admin, method = 'GET', body = null } = {}) {
  const t0 = performance.now();
  let r, text = '';
  try {
    r = await fetch(API + path, { method,
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined });
    text = await r.text();
  } catch (e) { console.log(`[NET-ERR] ${label} ${e.message}`); R.fail.push({ label, note: 'reseau' }); return { status: 0, text: '' }; }
  const ms = Math.round(performance.now() - t0);
  console.log(`[${String(r.status).padEnd(3)}] ${String(ms).padStart(5)}ms  ${label.padEnd(50)} ${text.replace(/\s+/g, ' ').slice(0, 140)}`);
  return { status: r.status, text, json: j(text), ms };
}
const ok = (cond, label, note = '') => {
  (cond ? R.pass : R.fail).push({ label, note });
  console.log(`   -> ${cond ? 'OK   ' : 'ECHEC'} ${label}${note ? ' :: ' + note : ''}`);
};
const warn = (label, note = '') => { R.warn.push({ label, note }); console.log(`   -> AVERT ${label}${note ? ' :: ' + note : ''}`); };
const listOf = (r) => { const d = r.json?.data; return Array.isArray(d) ? d : (d?.patients ?? d?.rdvs ?? d?.consultations ?? []); };
export { say, call, ok, warn, listOf, R, H, tokens, php, API, BACK, ETAB_QA, MARK };