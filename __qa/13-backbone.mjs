import { api } from './cdp.mjs';
import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const PTOK = S.pers_token; // token personnel → Bearer + X-Personnel-Token ( PAS etab )
const TS = Date.now().toString(36).toUpperCase();
let pass = 0, fail = 0;
const notes = [];

function check(id, label, cond, detail, extra = '') {
  if (cond) { pass++; console.log(`OK   [${id}] ${label} -> ${detail}`); }
  else { fail++; console.log(`FAIL [${id}] ${label} -> ${detail}`); if (extra) notes.push(`[${id}] ${extra}`); }
}

async function p(method, endpoint, body) {
  return api(method, endpoint, { token: PTOK, body }); // sans X-Etablissement-Token
}

console.log('=== Backend périmètre QA (token personnel seul) ===');
const tid = 'QA-' + TS;
let createdId = null;

let r = await p('GET', '/patients');
check('Q1', 'GET /patients', r.status === 200, `status=${r.status} total=${r.data?.data?.pagination?.total}`, JSON.stringify(r.data).slice(0, 200));

r = await p('POST', '/patients', { nom: 'Rakoto', prenom: 'QAP' + TS, sexe: 'M', age: 40, phone: '034' + TS.slice(-6) + '00' });
createdId = r.data?.data?.id || null;
check('Q2', 'POST /patients', [200, 201].includes(r.status) && !!createdId, `status=${r.status} id=${createdId}`, JSON.stringify(r.data).slice(0, 200));

if (createdId) {
  r = await p('GET', '/patients/' + createdId);
  check('Q3', 'GET /patients/{id}', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));
  r = await p('PUT', '/patients/' + createdId, { phone: '0349999999' });
  check('Q4', 'PUT /patients/{id}', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));
}

r = await p('POST', '/patients', { nom: '', prenom: '', sexe: 'X', age: -1, phone: '' });
check('Q5', 'POST /patients invalide', r.status === 422, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/patients/999999999');
check('Q6', 'GET /patients/inexistant', r.status === 404, `status=${r.status}`);

r = await p('GET', '/registre-pf');
check('Q7', 'GET /registre-pf', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/analyses-registre');
check('Q8', 'GET /analyses-registre', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/consultations');
check('Q9', 'GET /consultations', r.status === 200, `status=${r.status} total=${r.data?.pagination?.total ?? r.data?.total ?? '?'}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/traitements');
check('Q10', 'GET /traitements', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/medicines');
check('Q11', 'GET /medicines', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/pharmacies');
check('Q12', 'GET /pharmacies', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/materiel');
check('Q13', 'GET /materiel', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/waiting-queues');
check('Q14', 'GET /waiting-queues', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/dashboard/stats');
check('Q15', 'GET /dashboard/stats', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 220));

r = await p('GET', '/registre-cpn-echo');
check('Q16', 'GET /registre-cpn-echo', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/rdv');
check('Q17', 'GET /rdv', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/care-sessions');
check('Q18', 'GET /care-sessions', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

r = await p('GET', '/admin/utilisateurs');
check('Q19', 'GET /admin/utilisateurs (admin)', r.status === 200, `status=${r.status}`, JSON.stringify(r.data).slice(0, 200));

console.log(`\n=== PASS=${pass} FAIL=${fail} ===`);
for (const n of notes) console.log('NOTE:', n);
process.exitCode = 0;
