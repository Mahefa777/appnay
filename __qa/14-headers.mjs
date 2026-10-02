import { api } from './cdp.mjs';

/** Compare l'auth par header d'établissement vs Bearer. */
const cases = [
  // Avec X-Etablissement-Id (attendu par quasi tous les index)
  ['Avec X-Etablissement-Id', { 'X-Etablissement-Id': '9' }, '/patients'],
  ['X-Etablissement-Id + search', { 'X-Etablissement-Id': '9' }, '/patients?search=QA'],
  ['E-Id + registre-pf', { 'X-Etablissement-Id': '9' }, '/registre-pf'],
  ['E-Id + analyses-registre', { 'X-Etablissement-Id': '9' }, '/analyses-registre'],
  ['E-Id + consultations', { 'X-Etablissement-Id': '9' }, '/consultations'],
  ['E-Id + traitements', { 'X-Etablissement-Id': '9' }, '/traitements'],
  ['E-Id + medicines', { 'X-Etablissement-Id': '9' }, '/medicines'],
  ['E-Id + pharmacies', { 'X-Etablissement-Id': '9' }, '/pharmacies'],
  ['E-Id + materiel', { 'X-Etablissement-Id': '9' }, '/materiel'],
  ['E-Id + registre-cpn-echo', { 'X-Etablissement-Id': '9' }, '/registre-cpn-echo'],
];

import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));

for (const [label, extra, url] of cases) {
  const headers = { Accept: 'application/json', Authorization: 'Bearer ' + S.pers_token, 'X-Personnel-Token': S.pers_token, ...extra };
  const res = await fetch('http://127.0.0.1:8000/api' + url, { headers });
  const text = await res.text();
  let total = '?';
  try {
    const j = JSON.parse(text);
    total = j?.data?.pagination?.total ?? j?.data?.total ?? (Array.isArray(j?.data) ? j.data.length : '?');
  } catch {}
  console.log(`${res.status} [${label}] ${url} total=${total} ${res.status >= 500 ? text.slice(0, 80) : ''}`);
}
