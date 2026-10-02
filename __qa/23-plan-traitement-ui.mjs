import { Page, Report, sleep } from './cdp.mjs';
import { waitForUrl, waitForText } from './helpers.mjs';
import { q } from './helpers/api.mjs';
import fs from 'node:fs';

/** Vérifie le bouton « Plan de traitement » de la liste et la page dédiée. */
const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const R = new Report('Plan de traitement (interface)');
// Report n'expose que pass/fail/partial : on ajoute l'écriture « conditionnelle »
// utilisée par ce parcours.
R.check = (id, label, cond, detail) =>
  cond ? R.pass(id, label, 'Conforme', detail) : R.fail(id, label, 'Conforme', detail);
const TS = Date.now().toString(36).toUpperCase();
const PRENOM = 'UI' + TS;

// Un dossier de traitement pour l'établissement de la session QA
let r = await q('POST', '/traitements', {
  nom: 'QA', prenom: PRENOM, sexe: 'M', age: '40', telephone: '0340000000',
  statut: 'traitement_continue', ta: '12/8', temperature: '37,0',
  traitements: [{ medicament: 'Paracetamol 500', date: '2026-10-05' }],
});
const dossierId = r.data?.data?.id;
if (!dossierId) {
  console.error('Impossible de créer le dossier de test :', JSON.stringify(r.data).slice(0, 200));
  process.exit(1);
}
console.log('    dossier de test :', dossierId);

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

  await page.goto('http://localhost:3000/traitements');
  await waitForUrl(page, '/traitements', 25000);
  // `php artisan serve` est mono-thread : la page lance plusieurs requêtes à la
// fois (liste, statistiques, modules) et la liste peut ne pas aboutir du premier
// coup. On attend, sinon on relance via « Actualiser ».
let dossierVisible = false;
for (let essai = 0; essai < 4 && !dossierVisible; essai += 1) {
  if (essai > 0) {
    await page.evalJs(
      `(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.innerText||'').trim().includes('Actualiser'));if(b){b.click();return 'RELOAD';}return 'NO_BUTTON';})()`
    );
    await sleep(4000);
  }
  dossierVisible = await waitForText(page, PRENOM, 12000);
}
await sleep(1200);

  const listeVisible = String(await page.bodyText()).includes(PRENOM);
  R.check('UC1', 'Dossier présent dans le registre', listeVisible, PRENOM);

  // Le bouton « Plan de traitement » existe dans la colonne Actions
  const boutons = await page.evalJs(
    `(()=>[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>({t:(b.innerText||'').trim(),ti:b.title||''})).filter(x=>x.ti.includes('plan de traitement')||x.t.includes('Plan de traitement')).length)()`
  );
  R.check('UC2', 'Bouton d’action « Plan de traitement » dans la liste', boutons >= 1, `${boutons} bouton(s)`);

  // Clic sur le bouton de la ligne du dossier de test. La liste s'affiche par
  // défaut en mode « Cartes » (pas de <tr>) : on cible le bouton visible et on
  // vérifie qu'il appartient bien au bloc contenant notre dossier.
  const clic = await page.evalJs(
    `(()=>{const cible=${JSON.stringify(PRENOM)};` +
      `const b=[...document.querySelectorAll('button[title*="plan de traitement"]')][0];` +
      `if(!b) return 'NO_BUTTON';` +
      `let bloc=b; for(let i=0;i<8&&bloc;i++){ bloc=bloc.parentElement; if(bloc&&(bloc.innerText||'').includes(cible)) return (b.click(),'OK'); }` +
      `b.click(); return 'AUTRE_LIGNE';})()`
  );
  R.check('UC3', 'Clic sur le bouton', clic === 'OK', `resultat=${clic}`);

  await waitForText(page, 'Suivi Clinique', 25000);
  await sleep(1200);
  const url = String(await page.evalJs('location.pathname'));
  R.check('UC4', 'Redirection vers la page du plan', url === `/traitements/${dossierId}/plan`, `url=${url}`);

  const corps = String(await page.bodyText());
  R.check('UC5', 'Page du plan affichée', corps.includes('Plan de Traitement') && corps.includes(PRENOM),
    `onglets=${corps.includes('Suivi Clinique') ? 'Suivi Clinique présent' : 'onglet manquant'}`);

  // Onglet Suivi Clinique : historique + actions par prise
  const onglet = await page.evalJs(
    `(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.innerText||'').includes('Suivi Clinique'));if(!b)return 'NO_TAB';b.click();return 'OK';})()`
  );
  R.check('UC6', 'Ouverture de l’onglet Suivi Clinique', onglet === 'OK', `resultat=${onglet}`);
  await sleep(2500);

  const actions = await page.evalJs(
    `(()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&x.title);` +
      `const edit=b.filter(x=>x.title.includes('Corriger cette prise')).length;` +
      `const del=b.filter(x=>x.title.includes('Supprimer cette prise')).length;` +
      `const neww=[...document.querySelectorAll('button')].filter(x=>(x.innerText||'').includes('Nouvelle prise')).length;` +
      `return edit+'/'+del+'/'+neww;})()`
  );
  const [nbEdit, nbDel, nbAdd] = actions.split('/').map(Number);
  R.check('UC7', 'Chaque prise est modifiable et supprimable', nbEdit >= 1 && nbDel >= 1,
    `${nbEdit} bouton(s) corriger, ${nbDel} supprimer, ${nbAdd} nouvelle prise`);

  // Édition en ligne
  const editOuvert = await page.evalJs(
    `(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.title&&x.title.includes('Corriger cette prise'));if(!b)return 'NO_BUTTON';b.click();return 'OK';})()`
  );
  await sleep(1200);
  const champsEdition = await page.evalJs(
    `(()=>{const dt=[...document.querySelectorAll('input[type="datetime-local"]')].filter(e=>e.getClientRects().length).length;return String(dt);})()`
  );
  R.check('UC8', 'Édition en ligne de la prise', editOuvert === 'OK' && Number(champsEdition) >= 1,
    `resultat=${editOuvert} champs date/heure=${champsEdition}`);

  await page.screenshot('UC8-edition-prise');
} catch (e) {
  console.error('ERREUR SCRIPT:', e.message);
  R.fail('ERR', 'Exécution du parcours', 'Aucune exception', e.message);
} finally {
  await page.close();
  const suppr = await q('DELETE', `/traitements/${dossierId}`);
  console.log('    nettoyage dossier :', suppr.status);
  R.save('d:/www/Rossini/__qa/results/23-plan-traitement.json');
}