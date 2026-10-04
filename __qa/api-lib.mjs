/**
 * QA — Harnais de tests API (Laravel backend sur :8000)
 * Utilise fetch natif Node 22+. Aucune dépendance.
 */
import fs from 'node:fs';

export const BASE = process.env.QA_API || 'http://localhost:8000/api';
const LOG = 'd:/www/Rossini/__qa/results/api-tests.json';

const state = { results: [], pass: 0, fail: 0, warn: 0, skip: 0 };

export function log(msg) {
  process.stdout.write(msg + '\n');
}

export async function req(method, path, { token, etabId, body, headers = {} } = {}) {
  const h = { Accept: 'application/json', ...headers };
  if (body !== undefined) h['Content-Type'] = 'application/json';
  if (token) h['Authorization'] = `Bearer ${token}`;
  if (etabId !== undefined) h['X-Etablissement-Id'] = String(etabId);

  const res = await fetch(BASE + path, {
    method,
    headers: h,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-JSON */ }
  return { status: res.status, json, text, headers: res.headers };
}

const results = [];
export function record(id, ok, label, detail) {
  results.push({ id, ok, label, detail, at: new Date().toISOString() });
  const tag = ok === true ? 'PASS' : ok === 'WARN' ? 'INFO' : 'FAIL';
  if (ok === true) state.pass++;
  else if (ok === 'WARN') state.warn++;
  else if (ok === 'SKIP') state.skip++;
  else state.fail++;
  log(`${tag} [${id}] ${label}${detail ? ' :: ' + detail : ''}`);
  return ok;
}

export function pass(id, label, detail) { return record(id, true, label, detail); }
export function fail(id, label, detail) { return record(id, false, label, detail); }
export function warn(id, label, detail) { return record(id, 'WARN', label, detail); }
export function skip(id, label, detail) { return record(id, 'SKIP', label, detail); }

/** Vérifie le statut HTTP attendu ; retourne la réponse. */
export function expectStatus(id, label, res, expected) {
  const exp = Array.isArray(expected) ? expected : [expected];
  const ok = exp.includes(res.status);
  record(id, ok, label, `attendu=${exp.join('/')} obtenu=${res.status} ${ok ? '' : truncate(res.text, 300)}`);
  return res;
}

export function truncate(s, n = 200) {
  if (!s) return '';
  s = String(s);
  return s.length > n ? s.slice(0, n) + '…' : s;
}

/** Connexion etablissement + personnel, renvoie les tokens. */
export async function login(email, pwd, staffName, staffPwd) {
  const e = await req('POST', '/etablissement/login', { body: { email, password: pwd } });
  if (e.status !== 200 || !e.json?.token) throw new Error('Login etab KO: ' + e.status + ' ' + truncate(e.text, 200));
  const etabToken = e.json.token;
  const etabId = e.json.etablissement.id;

  const p = await req('POST', '/personnel/login', {
    etabId,
    token: etabToken,
    body: { etablissement_id: etabId, nom_complet: staffName, password: staffPwd },
  });
  if (p.status !== 200 || !p.json?.token) throw new Error('Login personnel KO: ' + p.status + ' ' + truncate(p.text, 200));
  return { etabToken, etabId, staffToken: p.json.token, personnel: p.json.personnel, sub: e.json.subscription };
}

export function save() {
  fs.mkdirSync('d:/www/Rossini/__qa/results', { recursive: true });
  fs.writeFileSync(LOG, JSON.stringify({ ...state, results }, null, 2));
  log(`\n=== TOTAL PASS=${state.pass} FAIL=${state.fail} INFO=${state.warn} SKIP=${state.skip} ===`);
  log('Rapport: ' + LOG);
}

export { state };