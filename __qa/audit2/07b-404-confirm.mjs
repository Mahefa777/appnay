// 07b - Confirmation du 404 SPA : observation prolongee de l'etat affiche.
import { Page, sleep } from '../cdp.mjs';
import fs from 'node:fs';

const FRONT = 'http://localhost:3000';
const SESSION = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/audit2/session-qa-fresh.json', 'utf8'));
const page = await Page.open();
try {
  await page.goto(FRONT + '/');
  await page.evalJs(`(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(SESSION.etab_token)});` +
    `localStorage.setItem('personnel_token',${JSON.stringify(SESSION.pers_token)});` +
    `localStorage.setItem('etablissement_data',${JSON.stringify(SESSION.etab_data)});` +
    `localStorage.setItem('personnel_data',${JSON.stringify(SESSION.pers_data)});` +
    `localStorage.setItem('etablissement_bound',${JSON.stringify(SESSION.bound)});return 'OK';})()`);
  await page.goto(FRONT + '/route-qui-nexiste-pas', { waitMs: 2000 });
  for (const d of [3, 8, 15]) {
    await sleep(d * 1000);
    const t = (await page.bodyText() || '').replace(/\n/g, ' | ').slice(0, 200);
    const u = await page.url();
    console.log(`t+${d}s url=${u} texte="${t}"`);
  }
  const errs = (page.errors || []).slice(0, 3);
  console.log('erreurs JS: ' + JSON.stringify(errs));
  const r = await page.cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('D:/www/Rossini/__qa/audit2/shots/404-spa-confirm.png', Buffer.from(r.data, 'base64'));
  // comparaison : page legitime
  await page.goto(FRONT + '/patients', { waitMs: 3500 });
  const ok = (await page.bodyText() || '').replace(/\n/g, ' | ').slice(0, 120);
  console.log('page legitime /patients: "' + ok + '"');
} finally { await page.close(); }