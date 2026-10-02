import { Page, sleep } from './cdp.mjs';
import { waitForUrl, waitForText, toastTexts } from './helpers.mjs';
import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const TS = Date.now().toString(36).toUpperCase();

const page = await Page.open();
try {
  await page.goto('http://localhost:3000/');
  await page.evalJs(
    `(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(S.etab_token)});` +
      `localStorage.setItem('personnel_token',${JSON.stringify(S.pers_token)});` +
      `localStorage.setItem('etablissement_data',${JSON.stringify(S.etab_data)});` +
      `localStorage.setItem('personnel_data',${JSON.stringify(S.pers_data)});` +
      `localStorage.setItem('etablissement_bound',${JSON.stringify(S.bound)});return 'OK';})()`
  );
  await page.goto('http://localhost:3000/patients');
  await waitForUrl(page, '/patients', 25000);
  await sleep(3000);
  await page.clickText('Nouveau Patient', { tag: 'button' });
  await sleep(1500);

  // Liste tous les champs du dialogue avec leur label
  const fields = await page.evalJs(`(()=>{
    const d=[...document.querySelectorAll('[role=dialog]')].filter(e=>e.getClientRects().length)[0];
    if(!d) return 'NO_DIALOG';
    return [...d.querySelectorAll('input,select,textarea')].map((e,i)=>{
      const lab = e.id ? d.querySelector('label[for="'+e.id+'"]') : null;
      return i+' :: '+(e.tagName)+'['+(e.type||'')+'] :: id='+(e.id||'-')+' :: ph='+(e.placeholder||'-')+' :: lab='+(lab?lab.innerText.trim():'-');
    }).join('\\n');
  })()`);
  console.log('CHAMPS DU DIALOGUE:\n' + fields);
} finally { await page.close(); }
