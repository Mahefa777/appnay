import { api } from './cdp.mjs';
import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const PTOK = S.pers_token;
const TS = Date.now().toString(36).toUpperCase();
let pass = 0, fail = 0, note = 0;
const notes = [];

function check(id, label, cond, detail, extra = '') {
  if (cond) { pass++; console.log(`OK   [${id}] ${label} -> ${detail}`); }
  else { fail++; console.log(`FAIL [${id}] ${label} -> ${detail}`); if (extra) notes.push(`[${id}] ${label} :: ${extra}`); }
}
function info(id, label, detail) { note++; console.log(`INFO [${id}] ${label} -> ${detail}`); }

/** Exactement comme le navigateur : Bearer + X-Personnel-Token + X-Etablissement-Id */
async function q(method, endpoint, body) {
  return api(method, endpoint, { token: PTOK, body, etabToken: null });
}
function hdrs(extra = {}) {
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + PTOK,
    'X-Personnel-Token': PTOK,
    'X-Etablissement-Id': '9',
    ...extra,
  };
}
async function qh(method, endpoint, body) {
  const res = await fetch('http://127.0.0.1:8000/api' + endpoint, {
    method,
    headers: hdrs(),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data };
}

console.log('=== Backbone avec X-Etablissement-Id (contexte réel navigateur) ===');

// ── Patients : lecture / écriture / suppression ────────────────────────
let r = await qh('GET', '/patients');
check('B1', 'GET /patients', r.status === 200, `status=${r.status} total=${r.data?.data?.pagination?.total}`);

r = await qh('POST', '/patients', { nom: 'Rakoto', prenom: 'QB' + TS, sexe: 'F', age: 28, phone: '0347770000', email: 'qb@example.mg', date_of_birth: '1996-01-01' });
const pid = r.data?.data?.id;
check('B2', 'POST /patients', [200, 201].includes(r.status) && !!pid, `status=${r.status} id=${pid} dossier=${r.data?.data?.numero_dossier}`);

r = await qh('GET', '/patients/' + pid);
check('B3', 'GET /patients/{id}', r.status === 200, `status=${r.status} nom=${r.data?.data?.nom_complet}`);

r = await qh('GET', '/patients?search=QB' + TS);
check('B4', 'GET /patients?search=', r.status === 200 && (r.data?.data?.patients || []).length >= 1, `status=${r.status} trouvés=${r.data?.data?.patients?.length}`);

r = await qh('GET', '/patients?sexe=F&per_page=5&sort_by=nom&sort_order=asc');
check('B5', 'GET /patients filtrée+triée', r.status === 200, `status=${r.status} total=${r.data?.data?.pagination?.total}`);

r = await qh('GET', '/patients?per_page=9999');
check('B6', 'GET /patients?per_page=9999 (plafond)', r.status === 200, `status=${r.status} per_page=${r.data?.data?.pagination?.per_page}`);

r = await qh('PUT', '/patients/' + pid, { phone: '0349990000', allergies: 'latex' });
check('B7', 'PUT /patients/{id}', r.status === 200, `status=${r.status} telephone=${r.data?.data?.phone} allergies=${r.data?.data?.allergies}`);

r = await qh('PUT', '/patients/' + pid, { age: 200 });
check('B8', 'PUT /patients/{id} âge=200', r.status === 422, `status=${r.status}`);

r = await qh('PUT', '/patients/999999');
check('B9', 'PUT /patients/inexistant', r.status === 404, `status=${r.status}`);

r = await qh('GET', '/patients/999999');
check('B10', 'GET /patients/inexistant', r.status === 404, `status=${r.status}`);

// doublon
r = await qh('POST', '/patients', { nom: 'Rakoto', prenom: 'QB' + TS, sexe: 'F', age: 28, phone: '0347770000' });
info('B11', 'Doublon exact (nom/prénom/tel)', `status=${r.status} nouveau_id=${r.data?.data?.id}`);

// suppression du patient de test
r = await qh('DELETE', '/patients/' + pid);
check('B12', 'DELETE /patients/{id}', [200, 204].includes(r.status), `status=${r.status} body=${JSON.stringify(r.data).slice(0, 90)}`);

r = await qh('GET', '/patients/' + pid);
check('B13', 'GET après suppression', r.status === 404, `status=${r.status}`);

console.log(`\n=== PASS=${pass} FAIL=${fail} INFO=${note} ===`);
for (const n of notes) console.log('DETAIL:', n);
