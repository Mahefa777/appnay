import { Page, Report, sleep } from './cdp.mjs';
import { waitForAnyText, waitForUrl, waitForToastMatching, toastTexts } from './helpers.mjs';
import fs from 'node:fs';

/**
 * Module Patients : CRUD complet + validations + recherche/filtres/tri.
 */
const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const R = new Report('Module Patients');
const TS = Date.now().toString(36).toUpperCase();
const NOM_QA = 'Rakoto QA' + TS;
const PRENOM_QA = 'Test' + TS;

async function injectSession(page) {
  await page.goto('http://localhost:3000/');
  await page.evalJs(
    `(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(S.etab_token)});` +
      `localStorage.setItem('personnel_token',${JSON.stringify(S.pers_token)});` +
      `localStorage.setItem('etablissement_data',${JSON.stringify(S.etab_data)});` +
      `localStorage.setItem('personnel_data',${JSON.stringify(S.pers_data)});` +
      `localStorage.setItem('etablissement_bound',${JSON.stringify(S.bound)});` +
      `return 'OK';})()`
  );
}

const page = await Page.open();
try {
  await injectSession(page);
  await page.goto('http://localhost:3000/patients');
  if (!(await waitForUrl(page, '/patients', 25000))) {
    R.skip('P0', 'Session QA', 'Page patients', 'session invalide', 'Rejouer 07-session.mjs');
    throw new Error('stop');
  }
  await sleep(3500);

  // ── P1 : ouverture du formulaire de création ─────────────────────────
  const openBtn = await page.clickText('Nouveau Patient', { tag: 'button,a' });
  await sleep(1500);
  const formVisible = await page.evalJs(
    `(()=>{const d=[...document.querySelectorAll('[role=dialog], .fixed.inset-0')].filter(e=>e.getClientRects().length); return d.length? d[0].innerText.slice(0,120) : 'AUCUN_DIALOGUE';})()`
  );
  console.log('    dialogue:', formVisible.slice(0, 110));
  if (/patient/i.test(formVisible)) R.pass('P1', 'Ouverture du formulaire "Nouveau Patient"', 'Dialogue de création affiché', 'Dialogue affiché');
  else { R.fail('P1', 'Ouverture du formulaire "Nouveau Patient"', 'Dialogue de création', 'Rien ne s\'affiche'); throw new Error('stop'); }

  const dlgFields = await page.evalJs(
    `(()=>[...document.querySelectorAll('input,select,textarea')].map(e=>(e.tagName+'['+(e.type||e.tagName)+'] ph='+(e.placeholder||'')+' nom='+(e.name||'')+' lab='+(document.querySelector('label[for="'+e.id+'"]')?.innerText||'').slice(0,30))).join('\\n'))()`
  );
  console.log('    champs du dialogue:\n' + dlgFields.split('\n').map((l) => '      ' + l).join('\n'));
  await page.screenshot('P1-nouveau-patient');

  // ── P2 : soumission vide → validation ────────────────────────────────
  const saveClick = await page.evalJs(
    `(()=>{const btns=[...document.querySelectorAll('button')].filter(b=>/enregistrer|sauvegarder|créer|ajouter|valider/i.test(b.innerText)); if(!btns.length) return 'AUCUN_BOUTON'; btns[0].click(); return 'OK';})()`
  );
  await sleep(1200);
  const p2text = await page.evalJs(
    `(()=>{const d=[...document.querySelectorAll('[role=dialog]')].filter(e=>e.getClientRects().length); return d.length? d[0].innerText : document.body.innerText;})()`
  );
  if (/obligatoire|requis|remplir/i.test(p2text)) R.pass('P2', 'Création patient sans données', 'Blocage + messages de validation', 'Validation affichée');
  else {
    const t = await toastTexts(page);
    if (/obligatoire|remplir|erreur|validation/i.test(t.join(' '))) R.pass('P2', 'Création patient sans données', 'Blocage + message', 'Toast: ' + t.join(' ').slice(0, 90));
    else R.fail('P2', 'Création patient sans données', 'Blocage + messages', 'Aucune validation visible');
  }

  // ── P3 : création valide ─────────────────────────────────────────────
  console.log('    création du patient de test…');
  const fillRes = await page.evalJs(`(()=>{ 
    const get = (re) => [...document.querySelectorAll('input,textarea,select')].filter(e => re.test((e.placeholder||'')+' '+(e.name||'')+' '+(document.querySelector('label[for="'+e.id+'"]')?.innerText||'')));
    return get(/nom|name|patient/i).map(e=>e.placeholder+'|'+e.name);
  })()`);
  console.log('    champs nom détectés:', JSON.stringify(fillRes));
} catch (e) {
  if (e.message !== 'stop') {
    console.error('ERREUR SCRIPT:', e.message);
    R.fail('ERR', 'Execution du module Patients', 'Aucune exception', e.message);
  }
}
R.save('d:/www/Rossini/__qa/results/10-patients.json');
await page.close();
