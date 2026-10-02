import { api } from './cdp.mjs';
import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const ETAB = S.etab_token;
const TS = Date.now().toString(36).toUpperCase();
let pass = 0, fail = 0;

function check(id, label, cond, detail) {
  if (cond) { pass++; console.log(`OK   [${id}] ${label} -> ${detail}`); }
  else { fail++; console.log(`FAIL [${id}] ${label} -> ${detail}`); }
}

console.log('=== Module=patients via token ETABLISSEMENT (avec X-Etablissement-Id) ===');
// Reproduit exactement ce que fait le navigateur : auth + headers d'établissement
async function qa(method, endpoint, body) {
  return api(method, endpoint, { token: S.pers_token, body, etabToken: ETAB });
}

let r = await qa('GET', '/patients');
check('PB1', 'GET /patients (pers + etab)', r.status === 200, `status=${r.status} total=${r.data?.data?.pagination?.total}`);

let createdId = 201;
r = await qa('POST', '/patients', { nom: 'Rakoto', prenom: 'QAEtab' + TS, sexe: 'M', age: 40, phone: '0345555555' });
createdId = r.data?.data?.id || null;
check('PB2', 'POST /patients (pers + etab)', [200, 201].includes(r.status) && !!createdId, `status=${r.status} id=${createdId} etab=${r.data?.data?.etablissement_id}`);

if (createdId) {
  r = await qa('GET', '/patients/' + createdId);
  check('PB3', 'GET /patients/{id}', r.status === 200, `status=${r.status}`);
  r = await qa('PUT', '/patients/' + createdId, { phone: '0346666666' });
  check('PB4', 'PUT /patients/{id}', r.status === 200, `status=${r.status}`);
}

// Etablissement sans module ?
console.log('=== Modules résolus pour etab #9 ===');
r = await api('GET', '/etablissement/modules', { etabToken: ETAB });
console.log('GET /etablissement/modules ->', r.status, JSON.stringify(r.data).slice(0, 300));

// Vérifier la route registre-pf (module registre_pf = toujours dispo)
r = await qa('GET', '/registre-pf');
console.log('GET /registre-pf ->', r.status, JSON.stringify(r.data).slice(0, 150));

// analyses = module laboratory
r = await qa('GET', '/analyses-registre');
console.log('GET /analyses-registre ->', r.status, JSON.stringify(r.data).slice(0, 150));

console.log(`\n=== PASS=${pass} FAIL=${fail} ===`);
