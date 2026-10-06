// Reconnexion fraiche en 2 etapes puis sauvegarde de la session QA.
import { Page, sleep } from '../cdp.mjs';
import { waitForAnyText, waitForToastMatching } from '../helpers.mjs';
import fs from 'node:fs';

const FRONT = 'http://localhost:3000';
const page = await Page.open();
try {
  await page.goto(FRONT + '/');
  await waitForAnyText(page, ["Code d'invitation", 'Compte Admin'], 20000);
  await page.clickText('Compte Admin', { tag: 'button' });
  await sleep(900);
  await page.fill('input[type=email]', 'audit.qa@salama.mg');
  await page.fill('input[type=password]', 'audit1234');
  await page.click('form button[type=submit]');
  const staff = await waitForAnyText(page, ['Nom complet ou Email'], 25000);
  console.log('      etape etablissement: ' + !!staff + ' url=' + await page.url());
  if (!staff) { console.log('ECHEC etape 1'); process.exitCode = 1; }
  else {
    await sleep(1200);
    await page.fill('form input:not([type=password])', 'Admin QA');
    await page.fill('form input[type=password]', 'audit1234');
    await page.click('form button[type=submit]');
    await sleep(6000);
    const url = await page.url();
    console.log('      etape personnel, url=' + url);
    if (!url.includes('/dashboard')) { console.log('ECHEC etape 2'); process.exitCode = 1; }
    else {
      const vals = await page.evalJs(`(()=>({etab_token: localStorage.getItem('etablissement_token'), pers_token: localStorage.getItem('personnel_token'), etab_data: localStorage.getItem('etablissement_data'), pers_data: localStorage.getItem('personnel_data'), bound: localStorage.getItem('etablissement_bound')}))()`);
      fs.writeFileSync('d:/www/Rossini/__qa/audit2/session-qa-fresh.json', JSON.stringify({ ...vals, savedAt: new Date().toISOString() }, null, 2));
      console.log('      session-qa-fresh.json ecrit (pers_token=' + String(vals.pers_token).slice(0, 12) + '...)');
    }
  }
} finally {
  await page.close();
}