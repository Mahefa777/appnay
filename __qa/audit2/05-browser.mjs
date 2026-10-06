// 05 - Audit navigateur : session QA puis visite des ecrans.
import { Page, Report, sleep } from '../cdp.mjs';
import { waitForAnyText, waitForUrl } from '../helpers.mjs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const BACK = 'D:\\www\\Rossini\\SalamaBack';
const FRONT = 'http://localhost:3000';
const SHOTS2 = 'D:\\www\\Rossini\\__qa\\audit2\\shots';
fs.mkdirSync(SHOTS2, { recursive: true });

const php = (code) =>
  execFileSync('php', ['artisan', 'tinker', `--execute=${code}`], { cwd: BACK, encoding: 'utf8' }).trim();
let SESSION = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
let SESSION_FROM_TOKENS = false;
try {
  const tok = JSON.parse(php(`echo json_encode(['adm'=>\\App\\Models\\Personnel::where('id',23)->value('api_token'),'etab'=>\\App\\Models\\Etablissement::find(9)?->token_permanent]);`));
  if (tok.adm) { SESSION.pers_token = tok.adm; SESSION_FROM_TOKENS = true; }
  if (tok.etab) { SESSION.etab_token = tok.etab; SESSION_FROM_TOKENS = true; }
} catch {}
  // si les jetons viennent d une reconnexion fraiche, le cache local peut etre
  // obsolete : on ne l injecte que si les jetons viennent du meme fichier.
  const inject = SESSION_FROM_TOKENS
    ? `(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(SESSION.etab_token)});` +
      `localStorage.setItem('personnel_token',${JSON.stringify(SESSION.pers_token)});return 'OK';})()`
    : `(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(SESSION.etab_token)});` +
      `localStorage.setItem('personnel_token',${JSON.stringify(SESSION.pers_token)});` +
      `localStorage.setItem('etablissement_data',${JSON.stringify(SESSION.etab_data)});` +
      `localStorage.setItem('personnel_data',${JSON.stringify(SESSION.pers_data)});` +
      `localStorage.setItem('etablissement_bound',${JSON.stringify(SESSION.bound)});return 'OK';})()`;

const PAGES = [
  ['U1', '/dashboard', 'Tableau de bord', ['Tableau', 'Patient', 'Consultation']],
  ['U2', '/patients', 'Patients', ['Patient', 'Nouveau', 'Recherch']],
  ['U3', '/consultations', 'Consultations', ['Consultation', 'Nouvelle']],
  ['U4', '/rdv', 'Rendez-vous', ['Rendez', 'Nouveau']],
  ['U5', '/registre-pf', 'Registre PF', ['Registre', 'PF']],
  ['U6', '/analyses', 'Analyses', ['Analyse']],
  ['U7', '/traitements', 'Traitements', ['Traitement']],
  ['U8', '/medicines', 'Medicaments', ['dicament', 'Stock']],
];
const PAGES2 = [
  ['U9', '/materiel', 'Materiel', ['riel']],
  ['U10', '/care-sessions', 'Sessions de soins', ['Session', 'soin']],
  ['U11', '/transactions', 'Transactions', ['Transaction', 'Facture']],
  ['U12', '/payments', 'Paiements', ['Paiement', 'Montant']],
  ['U13', '/statistics', 'Statistiques', ['Statistique', 'Total']],
  ['U14', '/users', 'Utilisateurs', ['Utilisateur', 'Personnel']],
  ['U15', '/settings', 'Parametres', ['Param', 'Centre', 'Enregistrer']],
  ['U16', '/mon-abonnement', 'Mon abonnement', ['Abonnement', 'Plan']],
];

const rep = new Report('Audit navigateur 2026-10-04');
const page = await Page.open();
const shot = async (name) => {
  const r = await page.cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SHOTS2, name + '.png'), Buffer.from(r.data, 'base64'));
};
try {
  await page.goto(FRONT + '/');
  await page.evalJs(inject);
  // le contexte hydrate depuis le cache local : etabl_data DOIT etre aussi present
  const hydra = await page.evalJs(`JSON.stringify({bound: localStorage.getItem('etablissement_bound'), hasData: !!localStorage.getItem('etablissement_data'), hasTok: !!localStorage.getItem('etablissement_token')})`);
  console.log('      hydratation: ' + hydra);
  // capture les appels reseau pendant la verification de session
  await sleep(6000);
  const sess = await page.evalJs(`JSON.stringify({url: location.href, hasTok: !!localStorage.getItem('personnel_token'), body: (document.body?document.body.innerText:'').slice(0,160)})`);
  console.log('      apres 6s: ' + sess);
  const net = (page.responses || []).filter((r) => r.url.includes('verify') || r.url.includes('/me')).map((r) => r.status + ' ' + r.url.split('/api/')[1]).slice(0, 8);
  console.log('      verifs session: ' + JSON.stringify(net));
  console.log('      erreurs JS: ' + JSON.stringify((page.errors || []).slice(0, 4)));
  await page.goto(FRONT + '/dashboard', { waitMs: 4000 });
  const onDash = await waitForUrl(page, '/dashboard', 20000);
  rep.add('U0', 'reprise de session QA', 'acces dashboard', onDash ? 'dashboard affiche' : 'redirige vers ' + await page.url(), onDash ? 'PASS' : 'FAIL');
  if (onDash) {
    for (const [id, route, label, hints] of [...PAGES, ...PAGES2]) {
      page.resetLogs();
      const t0 = Date.now();
      await page.goto(FRONT + route, { waitMs: 3500 });
      const url = await page.url();
      const text = (await page.bodyText()) || '';
      const dur = Date.now() - t0;
      const fails = (page.responses || []).filter((r) => r.url.includes('/api/') && r.status >= 400);
      const jsErr = (page.errors || []).slice(0, 4);
      const hit = hints.filter((h) => text.includes(h));
      await shot('nav-' + id);
      if (url.includes('/login')) rep.fail(id, 'Page ' + label, 'affichage', 'redirigee vers connexion', fails.map((f) => f.status + ' ' + f.url.split('/api/')[1]).join(', ').slice(0, 200));
      else if (hit.length === 0 && text.length < 80) rep.fail(id, 'Page ' + label, 'contenu', 'page vide (' + text.length + ' car.)', jsErr.join(' | ').slice(0, 180));
      else if (fails.length) rep.partial(id, 'Page ' + label, 'sans erreur API', 'affichee (' + dur + ' ms) + ' + fails.length + ' erreur(s)', fails.map((f) => f.status + ' ' + (f.url.split('/api/')[1] || '')).join(', ').slice(0, 220));
      else if (jsErr.length) rep.partial(id, 'Page ' + label, 'sans erreur JS', 'affichee (' + dur + ' ms) + erreur(s) JS', jsErr.join(' | ').slice(0, 220));
      else rep.pass(id, 'Page ' + label + ' (' + dur + ' ms)', 'contenu', 'OK (' + text.length + ' car.), indices: ' + hit.join(', '));
    }
    page.resetLogs();
    await page.setViewport(390, 844);
    await page.goto(FRONT + '/patients', { waitMs: 3000 });
    const hScroll = await page.evalJs(`document.documentElement.scrollWidth > window.innerWidth + 1`);
    await shot('nav-mobile-patients');
    rep.add('U17', 'mobile 390px page patients', 'pas de defilement horizontal', hScroll ? 'defilement horizontal' : 'OK', hScroll ? 'FAIL' : 'PASS');
    await page.setViewport(1440, 900);
    await page.goto(FRONT + '/patients', { waitMs: 2500 });
    const a11y = await page.evalJs(`JSON.stringify({imgsSansAlt: document.querySelectorAll('img:not([alt])').length, btnsSansNom: [...document.querySelectorAll('button')].filter(b=>!(b.innerText||'').trim()&&!b.getAttribute('aria-label')).length, h1: document.querySelectorAll('h1').length})`);
    console.log('      A11Y: ' + a11y);
    const a = JSON.parse(a11y);
    rep.add('U18', 'a11y de base (patients)', 'images alt + boutons nommes', a11y, (a.imgsSansAlt === 0 && a.btnsSansNom === 0) ? 'PASS' : 'PARTIAL');
  }
  rep.save('d:/www/Rossini/__qa/audit2/results-navigation.json');
} catch (e) {
  console.error('ERREUR SCRIPT:', e.message);
  rep.fail('ERR', 'execution', 'aucune exception', e.message);
  rep.save('d:/www/Rossini/__qa/audit2/results-navigation.json');
} finally {
  await page.close();
}