// 07 - 404 SPA, mesures de performance API (temps de reponse), entetes.
import { Page, sleep } from '../cdp.mjs';
import { waitForAnyText } from '../helpers.mjs';
import fs from 'node:fs';

const FRONT = 'http://localhost:3000';
const API = 'http://127.0.0.1:8000/api';
const SESSION = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/audit2/session-qa-fresh.json', 'utf8'));
const H = { Authorization: 'Bearer ' + SESSION.pers_token, 'X-Personnel-Token': SESSION.pers_token };

// ---- A. 404 SPA ----
const page = await Page.open();
try {
  await page.goto(FRONT + '/');
  await page.evalJs(`(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(SESSION.etab_token)});` +
    `localStorage.setItem('personnel_token',${JSON.stringify(SESSION.pers_token)});` +
    `localStorage.setItem('etablissement_data',${JSON.stringify(SESSION.etab_data)});` +
    `localStorage.setItem('personnel_data',${JSON.stringify(SESSION.pers_data)});` +
    `localStorage.setItem('etablissement_bound',${JSON.stringify(SESSION.bound)});return 'OK';})()`);
  await page.goto(FRONT + '/route-qui-nexiste-pas', { waitMs: 3500 });
  const u1 = await page.url();
  const t1 = (await page.bodyText() || '').slice(0, 220).replace(/\n/g, ' | ');
  console.log('404 SPA -> url=' + u1);
  console.log('  contenu: ' + t1);
  // retour navigateur
  await page.goto(FRONT + '/patients', { waitMs: 3000 });
  const u2 = await page.url();
  console.log('retour /patients -> ' + u2);
  const r = await page.cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('D:/www/Rossini/__qa/audit2/shots/404-spa.png', Buffer.from(r.data, 'base64'));
} finally { await page.close(); }

// ---- B. Performances API (5 mesures par endpoint) ----
console.log('\n=== PERF API (ms, 5 essais, jeton personnel admin) ===');
const endpoints = ['/patients?per_page=20', '/consultations?per_page=20', '/dashboard/stats',
  '/admin/transactions', '/invoices?per_page=20', '/rdv', '/medicines?per_page=20',
  '/billing/catalog', '/admin/utilisateurs', '/stats/overview', '/financial-audit-logs'];
const rows = [];
for (const ep of endpoints) {
  const times = [];
  let status = 0;
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    const res = await fetch(API + ep, { headers: H });
    await res.text();
    times.push(Math.round(performance.now() - t0));
    status = res.status;
  }
  times.sort((a, b) => a - b);
  const med = times[2];
  rows.push({ ep, med, min: times[0], max: times[4], status });
  console.log(`  ${String(med).padStart(4)} ms (min ${times[0]}, max ${times[4]})  [${status}] ${ep}`);
}
const slow = rows.filter((r) => r.med > 500);
console.log(`\n  endpoints medians > 500ms : ${slow.length}`);
slow.forEach((s) => console.log('    - ' + s.ep + ' = ' + s.med + ' ms'));
fs.writeFileSync('D:/www/Rossini/__qa/audit2/perf.json', JSON.stringify(rows, null, 2));