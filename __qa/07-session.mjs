import { Page, sleep } from './cdp.mjs';
import { waitForAnyText } from './helpers.mjs';

/**
 * Ouvre une session connectée (établissement + personnel) et sauvegarde
 * l'état dans session-qa.json pour réutilisation par les autres tests.
 */
const ETAB_EMAIL = 'audit.qa@salama.mg';
const ETAB_PWD = 'audit1234';
const STAFF_NAME = 'Admin QA';
const STAFF_PWD = 'audit1234';

const page = await Page.open();
try {
  await page.goto('http://localhost:3000/');
  await waitForAnyText(page, ["Code d'invitation", 'Nom complet ou Email'], 30000);
  await page.clickText('Compte Admin', { tag: 'button' });
  await sleep(900);
  await page.fill('input[type=email]', ETAB_EMAIL);
  await page.fill('input[type=password]', ETAB_PWD);
  await page.click('form button[type=submit]');
  await waitForAnyText(page, ['Nom complet ou Email'], 25000);
  await sleep(1500);
  await page.fill('form input:not([type=password])', STAFF_NAME);
  await page.fill('form input[type=password]', STAFF_PWD);
  await page.click('form button[type=submit]');
  await sleep(6000);
  const url = await page.url();
  console.log('URL:', url);
  const storage = await page.evalJs(
    `(()=>({keys: Object.keys(localStorage), etab: !!localStorage.getItem('etablissement_token'), pers: !!localStorage.getItem('personnel_token')}))()`
  );
  console.log('STORAGE:', JSON.stringify(storage));
  if (!url.includes('/dashboard')) {
    console.log('ECHEC DE CONNEXION');
    process.exitCode = 1;
  } else {
    console.log('CONNECTE OK. Sauvegarde de la session…');
    const vals = await page.evalJs(
      `(()=>({etab_token: localStorage.getItem('etablissement_token'), pers_token: localStorage.getItem('personnel_token'), etab_data: localStorage.getItem('etablissement_data'), pers_data: localStorage.getItem('personnel_data'), bound: localStorage.getItem('etablissement_bound')}))()`
    );
    const fs = await import('node:fs');
    fs.writeFileSync('d:/www/Rossini/__qa/session-qa.json', JSON.stringify({ ...vals, savedAt: new Date().toISOString() }, null, 2));
    console.log('session-qa.json écrit');
  }
} finally {
  await page.close();
}
