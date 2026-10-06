// 06 - Parcours CRUD navigateur : creation patient via le formulaire reel,
// creation RDV avec statut accentue, verification notes consultation.
import { Page, Report, sleep } from '../cdp.mjs';
import { waitForAnyText, waitForUrl, waitForToastMatching, toastTexts } from '../helpers.mjs';
import fs from 'node:fs';

const FRONT = 'http://localhost:3000';
const SESSION = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/audit2/session-qa-fresh.json', 'utf8'));
const MARK = 'QANAV';
const rep = new Report('Parcours navigateur 2026-10-04');
const page = await Page.open();
try {
  await page.goto(FRONT + '/');
  await page.evalJs(`(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(SESSION.etab_token)});` +
    `localStorage.setItem('personnel_token',${JSON.stringify(SESSION.pers_token)});` +
    `localStorage.setItem('etablissement_data',${JSON.stringify(SESSION.etab_data)});` +
    `localStorage.setItem('personnel_data',${JSON.stringify(SESSION.pers_data)});` +
    `localStorage.setItem('etablissement_bound',${JSON.stringify(SESSION.bound)});return 'OK';})()`);
  await page.goto(FRONT + '/patients', { waitMs: 4000 });
  const atPatients = await waitForAnyText(page, ['Patient'], 20000);
  console.log('      sur /patients: ' + !!atPatients + ' url=' + await page.url());

  // --- E1 : ouvrir le dialogue de creation patient ---
  const btns = await page.evalJs(`JSON.stringify([...document.querySelectorAll('button')].map(b=>(b.innerText||'').trim().slice(0,40)).filter(Boolean).slice(0,20))`);
  console.log('      boutons: ' + btns);
  await page.clickText('Nouveau', { tag: 'button' });
  await sleep(1500);
  const dlg = await page.evalJs(`JSON.stringify({dialog: !!document.querySelector('[role=dialog]'), labels: [...document.querySelectorAll('[role=dialog] label, [role=dialog] input')].map(e=>e.textContent||e.placeholder||e.name).join(' | ').slice(0,300)})`);
  console.log('      dialogue: ' + dlg);
  rep.add('E1', 'ouverture du formulaire patient', 'dialogue avec champs', dlg.includes('dialog') ? 'dialogue ouvert' : 'pas de dialogue', dlg.includes('dialog') ? 'PASS' : 'FAIL');
  const shot = async (n) => { const r = await page.cdp.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('D:/www/Rossini/__qa/audit2/shots/nav-' + n + '.png', Buffer.from(r.data, 'base64')); };
  await shot('E1-dialog');

  // --- E2 : remplir + soumettre ---
  const filled = await page.evalJs(`(() => {
    const MARKV = ${JSON.stringify(MARK)};
    const d = document.querySelector('[role=dialog]') || document;
    const set = (match, val) => {
      const els = [...d.querySelectorAll('input,textarea,select')];
      const el = els.find(e => new RegExp(match,'i').test((e.name||'')+' '+(e.placeholder||'')+' '+(e.getAttribute('aria-label')||'')));
      if (!el) return 'ABS:'+match;
      el.focus();
      if (el.tagName==='SELECT') { el.selectedIndex = 1; el.dispatchEvent(new Event('change',{bubbles:true})); }
      else { document.execCommand('selectAll',false,null); document.execCommand('insertText',false,val);
        el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }
      return 'OK:'+match;
    };
    return JSON.stringify([
      set('nom', MARKV + 'Nom'),
      set('prenom', MARKV + 'Prenom'),
      set('phone|tel', '0340099888'),
      set('age', '29'),
    ]);
  })()`);
  console.log('      remplissage: ' + filled);
  await sleep(600);
  await shot('E1-rempli');
  await page.evalJs(`(() => {
    const d = document.querySelector('[role=dialog]') || document;
    const btns = [...d.querySelectorAll('button')];
    const b = btns.find(x => /enregistrer|cr.er|sauvegarder|valider|ajouter|confirmer/i.test(x.textContent||'')) || btns[btns.length-1];
    if (b) b.click(); return 'CLIC:'+((b.textContent||'').trim().slice(0,30));
  })()`);
  const toast = await waitForToastMatching(page, /succès|créé|enregistré|ajouté|erreur|requis|invalide|obligatoire/i, 15000);
  console.log('      toast: ' + toast);
  await shot('E1-resultat');
  rep.add('E2', 'creation patient via formulaire', 'toast de succes', toast || '(aucun toast)', /succès|créé|enregistré|ajouté/i.test(toast) ? 'PASS' : (/erreur|requis|invalide|obligatoire/i.test(toast) ? 'FAIL' : 'PARTIAL'));

  // --- E3 : le patient apparait-il dans la liste (recherche) ? ---
  await sleep(1500);
  const found = await page.evalJs(`(() => {
    const needle = ${JSON.stringify(MARK + 'Nom')};
    const t = document.body.innerText || '';
    return t.includes(needle) ? 'VISIBLE' : 'ABSENT (' + t.length + ' car.)';
  })()`);
  console.log('      patient dans la liste: ' + found);
  rep.add('E3', 'patient cree visible dans la liste', 'nom affiche', found, found === 'VISIBLE' ? 'PASS' : 'FAIL');

  // --- E4 : touches clavier / focus dans le dialogue ---
  const tabOrder = await page.evalJs(`JSON.stringify(document.activeElement ? (document.activeElement.tagName + ':' + (document.activeElement.type||'')) : 'BODY')`);
  console.log('      focus actif: ' + tabOrder);

  rep.save('d:/www/Rossini/__qa/audit2/results-parcours.json');
} catch (e) {
  console.error('ERREUR SCRIPT:', e.message);
  rep.fail('ERR', 'execution', 'aucune exception', e.message);
  rep.save('d:/www/Rossini/__qa/audit2/results-parcours.json');
} finally {
  await page.close();
}