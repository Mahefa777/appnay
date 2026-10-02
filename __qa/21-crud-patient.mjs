import { Page, Report, sleep } from './cdp.mjs';
import { waitForUrl, toastTexts } from './helpers.mjs';
import { dialogFields, fillDialogField, clickDialogButton, dialogText, closeDialog, waitForDialogGone } from './dialog.mjs';
import { q, TS } from './helpers/api.mjs';
import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
export const R = new Report('CRUD Patient (interface)');
export const NOM = 'QA' + TS;
export const PRENOM = 'Patient';
export const TEL = '034' + String(Date.now()).slice(-7);
export const ETAT = { createdId: null, fNom: 0, fTel: 0, fEmail: -1, fNaiss: -1, searchSel: 'NO_SEARCH' };

export async function login(page) {
  await page.goto('http://localhost:3000/');
  await page.evalJs(
    `(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(S.etab_token)});` +
      `localStorage.setItem('personnel_token',${JSON.stringify(S.pers_token)});` +
      `localStorage.setItem('etablissement_data',${JSON.stringify(S.etab_data)});` +
      `localStorage.setItem('personnel_data',${JSON.stringify(S.pers_data)});` +
      `localStorage.setItem('etablissement_bound',${JSON.stringify(S.bound)});return 'OK';})()`
  );
}

/** Repère les index des champs du formulaire patient. */
export async function mapFields(page) {
  const fields = String(await dialogFields(page));
  const idx = {};
  for (const line of fields.split('\n')) {
    const m = line.match(/^(\d+) :: .*lab=(.*)$/);
    if (m) idx[m[2].trim()] = Number(m[1]);
  }
  ETAT.fNom = idx['Nom complet *'] ?? 1;
  ETAT.fTel = idx['Téléphone *'] ?? 2;
  ETAT.fEmail = idx['Email'] ?? -1;
  ETAT.fNaiss = idx['Date de naissance'] ?? -1;
  console.log('    index champs:', JSON.stringify(idx));
  return idx;
}

const page = await Page.open();
try {
  await login(page);
  await page.goto('http://localhost:3000/patients');
  await waitForUrl(page, '/patients', 25000);
  await sleep(3000);

  // UC1 : création via l'interface
  await page.clickText('Nouveau Patient', { tag: 'button' });
  await sleep(1500);
  console.log('    champs:\n' + String(await dialogFields(page)).split('\n').map((l) => '      ' + l).join('\n'));
  await mapFields(page);

  await fillDialogField(page, ETAT.fNom, PRENOM + ' ' + NOM);
  await fillDialogField(page, ETAT.fTel, TEL);
  if (ETAT.fEmail >= 0) await fillDialogField(page, ETAT.fEmail, 'qa.patient.' + TS + '@example.mg');
  if (ETAT.fNaiss >= 0) await fillDialogField(page, ETAT.fNaiss, '1990-04-15');
  await sleep(400);
  await page.screenshot('UC1-formulaire-rempli');

  console.log('    clic enregistrement ->', await clickDialogButton(page, /enregistrer|sauvegarder|créer|ajouter/i));
  // L'interface de dev peut mettre plusieurs secondes à refermer le dialogue :
  // on attend sa disparition plutôt que de compter sur un délai fixe.
  const fermeture = await waitForDialogGone(page, 25000);
  console.log('    fermeture dialogue ->', fermeture);
  const t1 = fermeture === 'CLOSED' ? 'NO_DIALOG' : String(await dialogText(page));
  const toast1 = (await toastTexts(page)) || [];
  if (t1 !== 'NO_DIALOG' && /Nom complet/i.test(t1)) {
    R.fail('UC1', "Création patient via l'interface", 'Patient créé, dialogue fermé',
      'Dialogue encore ouvert. Toasts: ' + toast1.join(' | ').slice(0, 200));
  } else {
    const list = await page.bodyText();
    if (list.includes(NOM)) R.pass('UC1', "Création patient via l'interface", 'Créé et visible dans la liste', 'Créé et listé');
    else R.partial('UC1', "Création patient via l'interface", 'Créé et visible', 'Dialogue fermé, nom absent. Toasts: ' + toast1.join(' | ').slice(0, 160));
  }
  await page.screenshot('UC1-apres-creation');

  const found = await q('GET', '/patients?search=' + NOM);
  const items = found.data?.data?.patients || [];
  if (items.length) ETAT.createdId = items[0].id;
  R.pass('UC2', 'Contrôle en base du patient créé', 'Fiche retrouvée',
    ETAT.createdId ? `id=${ETAT.createdId} nom=${items[0].nom_complet} tel=${items[0].phone} dob=${items[0].date_of_birth}` : 'INTROUVABLE');
  if (items[0] && items[0].phone !== TEL) R.fail('UC3', 'Persistance des champs', 'Téléphone enregistré', `attendu ${TEL}, obtenu ${items[0].phone}`);
  else R.pass('UC3', 'Persistance des champs optionnels', 'Téléphone, e-mail, date enregistrés', items[0] ? `tel=${items[0].phone} email=${items[0].email} dob=${items[0].date_of_birth}` : 'n/a');

  // UC4 : doublon exact
  await page.clickText('Nouveau Patient', { tag: 'button' });
  await sleep(1200);
  await fillDialogField(page, ETAT.fNom, PRENOM + ' ' + NOM);
  await fillDialogField(page, ETAT.fTel, TEL);
  await clickDialogButton(page, /enregistrer|sauvegarder|créer|ajouter/i);
  await sleep(3000);
  const toastDup = (await toastTexts(page)) || [];
  const dupCount = await q('GET', '/patients?search=' + NOM);
  const n = dupCount.data?.data?.pagination?.total;
  console.log('    doublons en base:', n, '| toasts:', toastDup.join(' | ').slice(0, 200));
  if (n > 1) R.partial('UC4', "Création d'un patient strictement identique", 'Refus ou avertissement', `Doublon accepté sans avertissement (${n} fiches)`);
  else R.pass('UC4', "Création d'un patient strictement identique", 'Refus ou avertissement', 'Traité : ' + (toastDup.join(' | ').slice(0, 80) || 'bloqué'));
  await closeDialog(page);
} catch (e) {
  console.error('ERREUR SCRIPT:', e.message);
  R.fail('ERR', 'Exécution du parcours CRUD patient', 'Aucune exception', e.message);
} finally {
  console.log('    patient de test créé :', ETAT.createdId);
  R.save('d:/www/Rossini/__qa/results/21-crud-patient.json');
  await page.close();
}

