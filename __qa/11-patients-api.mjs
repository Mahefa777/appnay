import { api } from './cdp.mjs';
import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const TOKEN = S.pers_token;
const TS = Date.now().toString(36).toUpperCase();

// === principal ===
let pass = 0, fail = 0;
let createdId = null;

function check(id, label, cond, detail) {
  if (cond) { pass++; console.log(`OK   [${id}] ${label} -> ${detail}`); }
  else { fail++; console.log(`FAIL [${id}] ${label} -> ${detail}`); }
}

console.log('=== Backend Patients (token établissement #9) ===');

// PA1 : liste vide pour l'établissement QA
let r = await api('GET', '/patients', { token: TOKEN });
check('PA1', 'Liste patients établissement neuf', r.status === 200 && r.data?.data?.pagination?.total === 0, `status=${r.status} total=${r.data?.data?.pagination?.total}`);

// PA2 : création valide
r = await api('POST', '/patients', {
  token: TOKEN,
  body: { nom: 'Rakoto', prenom: 'Test' + TS, sexe: 'M', age: 34, phone: '0341111111', email: 'patient.qa@example.mg', date_of_birth: '1990-05-12', blood_type: 'O+', allergies: 'aucune', address: 'Tana' },
});
createdId = r.data?.data?.id || r.data?.patient?.id || null;
check('PA2', 'Création patient valide', r.status === 201 || (r.status === 200 && r.data?.success), `status=${r.status} id=${createdId} msg=${JSON.stringify(r.data).slice(0, 130)}`);

// PA3 : doublon autorisé ou non ? (création identique)
r = await api('POST', '/patients', {
  token: TOKEN,
  body: { nom: 'Rakoto', prenom: 'Test' + TS, sexe: 'M', age: 34, phone: '0341111111' },
});
console.log(`INFO [PA3] Second patient identique: status=${r.status} body=${JSON.stringify(r.data).slice(0, 160)}`);

// PA4 : données invalides
r = await api('POST', '/patients', { token: TOKEN, body: { nom: '', prenom: '', sexe: 'X', age: -5, phone: '' } });
check('PA4', 'Création patient invalide', r.status === 422, `status=${r.status} errors=${JSON.stringify(r.data?.errors || {}).slice(0, 160)}`);

// PA5 : e-mail invalide
r = await api('POST', '/patients', { token: TOKEN, body: { nom: 'X', prenom: 'Y', sexe: 'M', age: 30, phone: '034', email: 'pas-un-email' } });
check('PA5', 'E-mail patient invalide', r.status === 422, `status=${r.status}`);

// PA6 : âge hors bornes
r = await api('POST', '/patients', { token: TOKEN, body: { nom: 'X', prenom: 'Y', sexe: 'M', age: 999, phone: '034' } });
check('PA6', 'Âge=999', r.status === 422, `status=${r.status}`);

// PA7 : champs très longs (255+)
const big = 'A'.repeat(500);
r = await api('POST', '/patients', { token: TOKEN, body: { nom: big, prenom: 'Y', sexe: 'M', age: 30, phone: '034' } });
check('PA7', 'Nom de 500 caractères', r.status === 422, `status=${r.status}`);

// PA8 : sans token
r = await api('GET', '/patients', {});
check('PA8', 'Liste sans authentification', r.status === 401, `status=${r.status}`);

// PA9 : token invalide
r = await api('GET', '/patients', { token: 'faux-token-xyz' });
check('PA9', 'Liste avec token invalide', r.status === 401, `status=${r.status} body=${JSON.stringify(r.data).slice(0, 100)}`);

// PA10 : recherche
if (createdId) {
  r = await api('GET', '/patients?search=Test' + TS, { token: TOKEN });
  const items = r.data?.data?.patients || [];
  check('PA10', 'Recherche par nom', r.status === 200 && items.length >= 1, `status=${r.status} trouvés=${items.length}`);
}

// PA11 : filtre sexe
r = await api('GET', '/patients?sexe=M', { token: TOKEN });
check('PA11', 'Filtre sexe=M', r.status === 200, `status=${r.status} total=${r.data?.data?.pagination?.total}`);

// PA12 : tri
r = await api('GET', '/patients?sort_by=nom&sort_order=asc', { token: TOKEN });
check('PA12', 'Tri par nom asc', r.status === 200, `status=${r.status}`);

// PA13 : show
if (createdId) {
  r = await api('GET', '/patients/' + createdId, { token: TOKEN });
  check('PA13', 'Consultation fiche patient', r.status === 200, `status=${r.status}`);
}

// PA14 : show inexistant
r = await api('GET', '/patients/999999999', { token: TOKEN });
check('PA14', 'Fiche patient inexistante', r.status === 404, `status=${r.status}`);

// PA15 : update
if (createdId) {
  r = await api('PUT', '/patients/' + createdId, { token: TOKEN, body: { phone: '0342222222', allergies: 'pénicilline' } });
  check('PA15', 'Modification téléphone/allergies', r.status === 200, `status=${r.status} body=${JSON.stringify(r.data).slice(0, 140)}`);
}

// PA16 : update invalide
if (createdId) {
  r = await api('PUT', '/patients/' + createdId, { token: TOKEN, body: { age: -3 } });
  check('PA16', 'Modification âge=-3', r.status === 422, `status=${r.status}`);
}

// PA17 : isolation multi-établissement (patient de l'étape 1, id=35 d'un autre établ.)
r = await api('GET', '/patients/1', { token: TOKEN });
console.log(`INFO [PA17] Lecture patient établissement #1 avec token #9: status=${r.status} body=${JSON.stringify(r.data).slice(0, 160)}`);

console.log(`\n=== Patients backend : PASS=${pass} FAIL=${fail} ===`);
process.exitCode = fail ? 1 : 0;
