/**
 * Vérifie que les montants automatiques sont visibles dans les écrans :
 * tableau de bord, dashboard financier et mouvements.
 */
import { Page, Report, sleep } from './cdp.mjs';
import { waitForUrl, waitForText } from './helpers.mjs';
import { q } from './helpers/api.mjs';
import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const R = new Report('Montants automatiques dans les écrans (interface)');
R.check = (id, label, cond, detail) =>
  cond ? R.pass(id, label, 'Conforme', detail) : R.fail(id, label, 'Conforme', detail);

const jour = new Date().toISOString().slice(0, 10);
const numerique = (v) => Number.parseFloat(v) || 0;

// Données : consultation payée + analyse avec montant automatique
let r = await q('POST', '/consultations', {
  consultation_date: jour, consultation_time: '14:30', reason: 'Ecran montants ' + Date.now().toString(36),
  nom: 'QA', prenom: 'Ecran' + Date.now().toString(36).toUpperCase(), age: '45', sexe: 'F',
  telephone: '0340000000', type_consultation: 'consultation_generale', statut_paiement: 'paye',
});
const consultationId = r.data?.data?.id;
const montant = numerique(r.data?.data?.montant);

r = await q('GET', '/dashboard/stats');
const attendu = numerique(r.data?.data?.montant_a_facturer);

const page = await Page.open();
try {
  await page.goto('http://localhost:3000/');
  await sleep(1500);
  await page.evalJs(
    `(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(S.etab_token)});` +
      `localStorage.setItem('personnel_token',${JSON.stringify(S.pers_token)});` +
      `localStorage.setItem('etablissement_data',${JSON.stringify(S.etab_data)});` +
      `localStorage.setItem('personnel_data',${JSON.stringify(S.pers_data)});` +
      `localStorage.setItem('etablissement_bound',${JSON.stringify(S.bound)});return 'OK';})()`
  );

  // 1. Tableau de bord
  await page.goto('http://localhost:3000/dashboard');
  await waitForUrl(page, '/dashboard', 25000);
  await waitForText(page, 'Revenus', 25000);
  await sleep(1500);

  const corps = String(await page.bodyText());
  // Un montant s'affiche avec un séparateur de milliers : « 595 000 ».
  const montantsAffiches = (texte) => (texte.match(/\d{1,3}(?:[\s ]\d{3})+(?:[.,]\d{2})?/g) || []);
  const attenduAffiche = new Intl.NumberFormat('fr-FR').format(Math.round(attendu)).replace(/\u202f|\u00a0/g, ' ');

  R.check('UI-01', 'Tableau de bord : carte « À facturer » affichée', corps.includes('À facturer'),
    'carte des montants automatiques présente');
  R.check('UI-02', 'Tableau de bord : montants automatiques visibles',
    montantsAffiches(corps).length > 0 && montantsAffiches(corps).some((m) => m.replace(/\s/g, ' ') === attenduAffiche),
    `montants affichés : ${montantsAffiches(corps).slice(0, 6).join(' | ')} · attendu « ${attenduAffiche} »`);
  await page.screenshot('dashboard-montants');

  // 2. Dashboard financier (/transactions/dashboard)
  await page.goto('http://localhost:3000/transactions/dashboard');
  await waitForUrl(page, '/transactions/dashboard', 25000);
  await sleep(4500);
  const corpsFin = String(await page.bodyText());
  R.check('UI-03', 'Dashboard financier : montants affichés', montantsAffiches(corpsFin).length > 0,
    `montants : ${montantsAffiches(corpsFin).slice(0, 6).join(' | ')}`);
  await page.screenshot('financial-dashboard-montants');

  // 3. Mouvements & Caisse (/transactions)
  await page.goto('http://localhost:3000/transactions');
  await waitForUrl(page, '/transactions', 25000);
  await sleep(4500);
  const corpsMvt = String(await page.bodyText());
  R.check('UI-04', 'Mouvements & caisse : montants affichés', montantsAffiches(corpsMvt).length > 0,
    `montants : ${montantsAffiches(corpsMvt).slice(0, 6).join(' | ')}`);
  await page.screenshot('mouvements-montants');

  // 4. Sessions de soins : les prestations tarifées automatiquement
  await page.goto('http://localhost:3000/care-sessions');
  await waitForUrl(page, '/care-sessions', 25000);
  await sleep(4000);
  const corpsSess = String(await page.bodyText());
  R.check('UI-05', 'Sessions de soins : prestations tarifées affichées', montantsAffiches(corpsSess).length > 0,
    `montants : ${montantsAffiches(corpsSess).slice(0, 6).join(' | ')}`);

  info(`attendus : montant_a_facturer=${attendu} montant_consultation=${montant}`);
} catch (e) {
  console.error('ERREUR SCRIPT:', e.message);
  R.fail('ERR', 'Exécution du parcours écrans', 'Aucune exception', e.message);
} finally {
  await page.close();
  if (consultationId) {
    const suppr = await q('DELETE', `/consultations/${consultationId}`);
    console.log('    nettoyage :', suppr.status);
  }
  R.save('d:/www/Rossini/__qa/results/26-montants-ecrans.json');
}

function info(detail) {
  console.log('    ', detail);
}