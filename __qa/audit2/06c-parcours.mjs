// 06c - Parcours complet : creation d un patient via le formulaire reel
// (remplissage compatible React controlled inputs) puis verification liste/detail.
import { Page, sleep } from '../cdp.mjs';
import { waitForAnyText, waitForToastMatching } from '../helpers.mjs';
import fs from 'node:fs';

const FRONT = 'http://localhost:3000';
const SESSION = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/audit2/session-qa-fresh.json', 'utf8'));
const MARK = 'QANAV';
const rep = [];
const page = await Page.open();
const shot = async (n) => {
  const r = await page.cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('D:/www/Rossini/__qa/audit2/shots/parc-' + n + '.png', Buffer.from(r.data, 'base64'));
};
try {
  await page.goto(FRONT + '/');
  await page.evalJs(`(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(SESSION.etab_token)});` +
    `localStorage.setItem('personnel_token',${JSON.stringify(SESSION.pers_token)});` +
    `localStorage.setItem('etablissement_data',${JSON.stringify(SESSION.etab_data)});` +
    `localStorage.setItem('personnel_data',${JSON.stringify(SESSION.pers_data)});` +
    `localStorage.setItem('etablissement_bound',${JSON.stringify(SESSION.bound)});return 'OK';})()`);
  await page.goto(FRONT + '/patients', { waitMs: 4000 });
  await waitForAnyText(page, ['Patient'], 20000);

  // 1. ouverture du formulaire
  await page.clickText('Nouveau Patient', { tag: 'button' });
  await sleep(1500);
  const opened = await page.evalJs(`document.querySelectorAll('input[id]').length`);
  rep.push(['P1', 'formulaire patient ouvert', opened > 3 ? 'OK' : 'ECHEC (' + opened + ' champs)']);
  await shot('1-ouvert');

  // 2. remplissage (setter React)
  const fill = await page.evalJs(`(() => {
    const v = (id, val) => {
      const el = document.getElementById(id);
      if (!el) return 'ABS:' + id;
      const proto = el.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return 'OK:' + id;
    };
    const MARKV = ${JSON.stringify(MARK)};
    return JSON.stringify([
      v('name', MARKV + 'Nom Test'),
      v('phone', '0340077665'),
      v('email', MARKV.toLowerCase() + '@qa.test'),
      v('dateOfBirth', '1994-06-15'),
      v('gender', 'M'),
      v('address', 'Antananarivo QA'),
    ]);
  })()`);
  console.log('      remplissage: ' + fill);
  await sleep(700);
  await shot('2-rempli');

  // 3. soumission
  const clicked = await page.evalJs(`(() => {
    const b = [...document.querySelectorAll('button')].find(x => /ajouter|enregistrer|valider|cr.er/i.test((x.textContent||'').trim()));
    if (b) { b.click(); return (b.textContent||'').trim(); } return 'AUCUN';
  })()`);
  console.log('      bouton soumis: ' + clicked);
  const toast = await waitForToastMatching(page, /succès|créé|ajouté|enregistré|obligatoire|invalide|erreur/i, 18000);
  console.log('      toast: ' + toast);
  await shot('3-resultat');
  rep.push(['P2', 'soumission du formulaire', toast || '(aucun toast)']);
  await sleep(2000);

  // 4. presence dans la liste
  const visible = await page.evalJs(`(() => document.body.innerText.includes(${JSON.stringify(MARK + 'Nom')}) ? 'VISIBLE' : 'ABSENT')()`);
  console.log('      patient dans la liste: ' + visible);
  rep.push(['P3', 'patient cree visible dans la liste', visible]);
  await shot('4-liste');
  console.log('\n=== RESUME PARCOURS ===');
  rep.forEach((r) => console.log('  ' + (r[2] === 'VISIBLE' || r[2] === 'OK' ? 'OK   ' : 'CHECK') + ' ' + r[0] + ' ' + r[1] + ' -> ' + r[2]));
} catch (e) {
  console.error('ERREUR SCRIPT: ' + e.message);
} finally {
  await page.close();
}