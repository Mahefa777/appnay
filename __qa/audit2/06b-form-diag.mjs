// 06b - Diagnostic du formulaire patient : liste exacte des champs et libelles.
import { Page, sleep } from '../cdp.mjs';
import { waitForAnyText } from '../helpers.mjs';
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
  await page.goto(FRONT + '/patients', { waitMs: 4000 });
  await waitForAnyText(page, ['Patient'], 20000);
  await page.clickText('Nouveau Patient', { tag: 'button' });
  await sleep(1800);
  const dossier = await page.evalJs(`JSON.stringify({
    roleDialogs: document.querySelectorAll('[role=dialog]').length,
    dialogClasses: [...document.querySelectorAll('dialog,[class*=Dialog],[class*=dialog],[data-state=open]')].length,
    champs: [...document.querySelectorAll('input,select,textarea')].filter(e=>e.type!=='hidden').map(e=>({
      tag: e.tagName, type: e.type, name: e.name, id: e.id, ph: e.placeholder,
      aria: e.getAttribute('aria-label'), required: e.required || e.getAttribute('aria-required'),
      libelle: (e.id ? (document.querySelector('label[for="'+e.id+'"]')||{}).innerText : '') || (e.closest('label')||{}).innerText || ''
    })).slice(0, 40),
    boutons: [...document.querySelectorAll('button')].map(b=>(b.textContent||'').trim()).filter(Boolean).slice(0, 30)
  }, null, 1)`);
  console.log(dossier);
  fs.writeFileSync('D:/www/Rossini/__qa/audit2/form-patient.json', dossier);
} finally {
  await page.close();
}