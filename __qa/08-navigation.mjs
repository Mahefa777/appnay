import { Page, Report, sleep } from './cdp.mjs';
import { waitForAnyText, waitForUrl, waitForToastMatching } from './helpers.mjs';
import fs from 'node:fs';

/**
 * Parcours de navigation : visite de toutes les routes connectées avec
 * réutilisation de la session QA, contrôle du contenu, des erreurs JS et
 * des réponses API en échec (4xx/5xx).
 */
const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));

const PAGES = [
  ['N1', '/dashboard', 'Dashboard', ['Bienvenue', 'Dashboard', 'Total', 'Patient']],
  ['N2', '/patients', 'Patients', ['Patient', 'Nouveau', 'Recherch', 'Liste']],
  ['N3', '/waiting-queue', "File d'attente", ['File', 'attente', 'Ajouter', 'Liste']],
  ['N4', '/consultations', 'Consultations', ['Consultation', 'Nouvelle', 'Liste']],
  ['N5', '/registre-pf', 'Registre PF', ['Registre', 'PF', 'Nouvelle', 'Liste']],
  ['N6', '/analyses', 'Analyses', ['Analyse', 'Nouvelle', 'Résultat', 'Liste']],
  ['N7', '/traitements', 'Traitements', ['Traitement', 'Nouveau', 'Liste']],
  ['N8', '/pharmacies', 'Pharmacies', ['Pharmacie', 'Nouvelle', 'Liste', 'Stock']],
  ['N9', '/medicaments', 'Médicaments', ['Médicament', 'Nouveau', 'Stock', 'Liste']],
  ['N10', '/materiel', 'Matériel', ['Matériel', 'Nouveau', 'Liste']],
  ['N11', '/registre-cpn-echo-pf', 'Registre CPN/Echo/PF', ['Registre', 'CPN', 'Liste']],
  ['N12', '/statistics', 'Statistiques', ['Statistique', 'Total', 'Graphique', 'Rapport']],
  ['N13', '/care-sessions', 'Sessions de soins', ['Session', 'soin', 'Liste']],
  ['N14', '/transactions/dashboard', 'Dashboard financier', ['financier', 'Total', 'Montant', 'Recette']],
  ['N15', '/transactions', 'Mouvements & Caisse', ['Transaction', 'Facture', 'Montant', 'Paiement']],
  ['N16', '/payments', 'Paiements & Reçus', ['Paiement', 'Montant', 'Liste', 'Reçu']],
  ['N17', '/financial-audit', 'Audit Financier', ['Audit', 'Journal', 'Transaction']],
  ['N18', '/users', 'Utilisateurs', ['Utilisateur', 'Nouveau', 'Liste', 'Personnel']],
  ['N19', '/settings', 'Paramètres', ['Paramètre', 'Centre', 'Enregistrer']],
  ['N20', '/mon-abonnement', 'Mon abonnement', ['Abonnement', 'Plan']],
];

const R = new Report('Navigation & pages');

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
  await page.goto('http://localhost:3000/dashboard');
  if (!(await waitForUrl(page, '/dashboard', 25000))) {
    console.log('Reprise de session impossible — reconnexion fraîche requise');
    R.skip('N0', 'Reprise de session QA', 'Accès direct', 'session expirée', 'Rejouer 07-session.mjs');
  } else {
    for (const [id, route, label, hints] of PAGES) {
      page.resetLogs();
      const t0 = Date.now();
      await page.goto('http://localhost:3000' + route, { waitMs: 3500 });
      const url = await page.url();
      const text = (await page.bodyText()) || '';
      const dur = Date.now() - t0;
      const fails = (page.responses || []).filter(
        (r) => r.url.includes('/api/') && r.status >= 400
      );
      const jsErr = (page.errors || []).slice(0, 5);
      const hit = hints.filter((h) => text.includes(h));
      const screenshot = 'nav' + id;
      const onLogin = url.includes('/login');
      if (onLogin) {
        R.fail(id, 'Page ' + label + ' (' + route + ')', 'Affichage de la page', 'Redirigée vers la connexion', 'Réponses 4xx: ' + fails.map((f) => f.status + ' ' + f.url.split('/api/')[1]).join(', '));
      } else if (hit.length === 0 && text.length < 80) {
        R.fail(id, 'Page ' + label + ' (' + route + ')', 'Contenu de la page', 'Page vide ou blanche (' + text.length + ' car.)', 'JS: ' + jsErr.join(' | ').slice(0, 160));
        await page.screenshot(screenshot);
      } else if (fails.length > 0) {
        R.partial(id, 'Page ' + label + ' (' + route + ')', 'Affichage sans erreur API', 'Affichée (' + dur + ' ms) avec ' + fails.length + ' erreur(s) API', fails.map((f) => f.status + ' ' + (f.url.split('/api/')[1] || '')).join(', ').slice(0, 220));
        await page.screenshot(screenshot);
      } else if (jsErr.length > 0) {
        R.partial(id, 'Page ' + label + ' (' + route + ')', 'Affichage sans erreur JS', 'Affichée (' + dur + ' ms) avec erreur(s) JS', jsErr.join(' | ').slice(0, 220));
        await page.screenshot(screenshot);
      } else {
        R.pass(id, 'Page ' + label + ' (' + route + ')', 'Affichage de la page (' + dur + ' ms)', 'Contenu OK (' + text.length + ' car.), indices: ' + hit.join(', '));
      }
    }
  }
  R.save('d:/www/Rossini/__qa/results/08-navigation.json');
} catch (e) {
  console.error('ERREUR SCRIPT:', e.message);
  R.fail('ERR', 'Execution du parcours', 'Aucune exception', e.message);
  R.save('d:/www/Rossini/__qa/results/08-navigation.json');
} finally {
  await page.close();
}
