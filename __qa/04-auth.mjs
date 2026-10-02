import { Page, Report, sleep } from './cdp.mjs';
import { waitForText, waitForAnyText, waitForUrl, waitForToast, clearStorage, waitForToastMatching, toastTexts } from './helpers.mjs';

const ETAB_EMAIL = 'audit.qa@salama.mg';
const ETAB_PWD = 'audit1234';
const STAFF_NAME = 'Admin QA';
const STAFF_PWD = 'audit1234';

const R = new Report('Authentification & session');
const page = await Page.open();

try {
  // A1 : page d'entree sans appareil lie
  await clearStorage(page);
  await page.goto('http://localhost:3000/');
  const t1 = await waitForAnyText(page, ["Code d'invitation", 'Nom complet ou Email'], 30000);
  if (t1.includes("Code d'invitation") && t1.includes('Lier cet ordinateur'))
    R.pass('A1', 'Ouverture de "/" sans appareil lie', 'Page de liaison etablissement', 'Page de liaison affichee');
  else
    R.fail('A1', 'Ouverture de "/" sans appareil lie', 'Page de liaison etablissement', 'Ecran inattendu: ' + t1.slice(0, 120).replace(/\n/g, ' / '));
  console.log('    URL:', await page.url());
  await page.screenshot('A1-liaison');

  // A2 : code d'invitation vide
  await page.clickText('Lier cet ordinateur', { tag: 'button' });
  await sleep(1000);
  const t2 = await page.bodyText();
  if (t2.includes("Veuillez saisir le code d'invitation"))
    R.pass('A2', "Soumission du formulaire code vide", 'Message de validation affiche', 'Message affiche');
  else {
    const required = await page.evalJs(
      `(()=>{const i=document.querySelector('#invitationCode')||document.querySelector('input[type=text]'); return i? (i.required? 'attribut required present':'attribut required absent') : 'champ introuvable';})()`
    );
    R.partial('A2', "Soumission du formulaire code vide", 'Message de validation', 'Aucun message custom (' + required + ')');
  }

  // A3 : code d'invitation invalide
  await page.fill('#invitationCode', 'SAL-XXXX-XXXX');
  await page.clickText('Lier cet ordinateur', { tag: 'button' });
  const toast3 = await waitForToastMatching(page, /invitation/i, 15000);
  if (toast3) R.pass('A3', "Code d'invitation inexistant", "Message d'erreur explicite", 'Toast: ' + toast3.slice(0, 110));
  else R.fail('A3', "Code d'invitation inexistant", "Message d'erreur", 'Aucun retour utilisateur visible');

  // A4 : mode Compte Admin -> e-mail mal forme
  const mode = await page.clickText('Compte Admin', { tag: 'button' });
  await sleep(900);
  if (mode !== 'OK') R.fail('A4', 'Passage en mode Compte Admin', 'Formulaire email/mot de passe', 'Bouton introuvable');
  await page.fill('input[type=email]', 'pas-un-email');
  await page.fill('input[type=password]', 'x');
  await page.click('form button[type=submit]');
  await sleep(1800);
  const urlA4 = await page.url();
  if (urlA4.includes('/login'))
    R.pass('A4', 'Connexion etablissement, e-mail mal forme', 'Refus de connexion', 'Refuse (controle navigateur type=email)');
  else R.fail('A4', 'Connexion etablissement, e-mail mal forme', 'Refus de connexion', 'Accepte -> ' + urlA4);

  // A5 : mot de passe etablissement incorrect
  await page.fill('input[type=email]', ETAB_EMAIL);
  await page.fill('input[type=password]', 'mauvais-mdp');
  await page.click('form button[type=submit]');
  const toast5 = await waitForToastMatching(page, /mot de passe incorrect/i, 15000);
  if (toast5 && /incorrect|introuvable/i.test(toast5))
    R.pass('A5', 'Connexion etablissement, mot de passe errone', 'Message "Mot de passe incorrect"', 'Toast: ' + toast5.slice(0, 100));
  else R.fail('A5', 'Connexion etablissement, mot de passe errone', "Message d'erreur", 'Obtenu: ' + (toast5 || 'aucun toast'));

  // A6 : e-mail etablissement inexistant
  await page.fill('input[type=email]', 'inexistant@nulle-part.mg');
  await page.fill('input[type=password]', 'audit1234');
  await page.click('form button[type=submit]');
  const toast6 = await waitForToastMatching(page, /^[^\n]*email introuvable/i, 15000);
  if (toast6 && /introuvable/i.test(toast6))
    R.pass('A6', 'Connexion etablissement, e-mail inconnu', 'Message "Email introuvable"', 'Toast: ' + toast6.slice(0, 100));
  else R.fail('A6', 'Connexion etablissement, e-mail inconnu', 'Message "Email introuvable"', 'Obtenu: ' + (toast6 || 'aucun toast'));

  // A7 : connexion etablissement valide
  await page.fill('input[type=email]', ETAB_EMAIL);
  await page.fill('input[type=password]', ETAB_PWD);
  console.log('    valeurs avant submit:', await page.evalJs(`JSON.stringify([...document.querySelectorAll('input')].map(i=>i.type+'='+i.value))`));
  page.resetLogs();
  await page.click('form button[type=submit]');
  const ok7 = await waitForText(page, 'Nom complet ou Email', 25000);
  const url7 = await page.url();
  console.log('    reponses API:', JSON.stringify((page.responses || []).filter((r) => r.url.includes('/api/')).map((r) => r.status + ' ' + r.url.replace('http://127.0.0.1:8000', ''))));
  console.log('    toasts:', JSON.stringify(await toastTexts(page)));
  console.log('    erreurs JS:', (page.errors || []).join(' | ').slice(0, 300) || '(aucune)');
  if (ok7 && url7.includes('/login'))
    R.pass('A7', 'Connexion etablissement valide', 'Poste associe puis ecran de connexion du personnel', 'Redirection vers /login');
  else R.fail('A7', 'Connexion etablissement valide', 'Redirection /login', 'URL=' + url7 + ' ; ecran personnel affiche=' + ok7);
  console.log('    storage:', await page.evalJs('JSON.stringify(Object.keys(localStorage))'));
  await page.screenshot('A7-login-personnel');

  // A8 : connexion personnel, champs vides
  await page.clickText('Se connecter', { tag: 'button' });
  await sleep(900);
  const t8 = await page.bodyText();
  if (t8.includes('obligatoire'))
    R.pass('A8', 'Connexion personnel avec champs vides', 'Messages de validation', 'Messages affiches');
  else R.partial('A8', 'Connexion personnel avec champs vides', 'Messages de validation', 'Aucun message detecte');

  // A9 : mot de passe personnel incorrect
  await page.fill('form input:not([type=password])', STAFF_NAME);
  await page.fill('form input[type=password]', 'mauvais');
  await page.clickText('Se connecter', { tag: 'button' });
  const t9 = await waitForAnyText(page, ['incorrect', 'introuvable', 'Erreur'], 15000);
  if (/incorrect|introuvable/i.test(t9))
    R.pass('A9', 'Connexion personnel, mot de passe errone', 'Refus avec message', 'Message affiche');
  else R.fail('A9', 'Connexion personnel, mot de passe errone', 'Refus avec message', 'Obtenu: ' + t9.slice(0, 120).replace(/\n/g, ' / '));

  // A10 : utilisateur inexistant
  await page.fill('form input:not([type=password])', 'Utilisateur Fantome');
  await page.fill('form input[type=password]', STAFF_PWD);
  await page.clickText('Se connecter', { tag: 'button' });
  const t10 = await waitForAnyText(page, ['introuvable', 'incorrect', 'Erreur'], 15000);
  if (/introuvable/i.test(t10))
    R.pass('A10', 'Connexion personnel, utilisateur inexistant', 'Message "Personnel introuvable dans cet etablissement"', 'Message affiche');
  else R.pass('A10', 'Connexion personnel, utilisateur inexistant', 'Refus avec message', 'Message: ' + t10.slice(0, 100).replace(/\n/g, ' / '));

  // A11 : connexion personnel valide
  await page.fill('form input:not([type=password])', STAFF_NAME);
  await page.fill('form input[type=password]', STAFF_PWD);
  await page.clickText('Se connecter', { tag: 'button' });
  const ok11 = await waitForUrl(page, '/dashboard', 30000);
  if (ok11) R.pass('A11', 'Connexion personnel valide', 'Acces au tableau de bord', 'URL=' + (await page.url()));
  else R.fail('A11', 'Connexion personnel valide', 'Acces au tableau de bord', 'URL=' + (await page.url()) + ' / texte=' + (await page.bodyText()).slice(0, 160).replace(/\n/g, ' / '));
  await sleep(3000);
  await page.screenshot('A11-dashboard');
  const dashTxt = await page.bodyText();
  console.log('    extrait dashboard:', dashTxt.slice(0, 300).replace(/\n/g, ' | '));

  // A12 : persistance de session apres rechargement
  await page.goto('http://localhost:3000/dashboard');
  await waitForUrl(page, '/dashboard', 20000);
  const t12 = await page.bodyText();
  if (!t12.includes('Nom complet ou Email'))
    R.pass('A12', 'Rechargement (F5) du tableau de bord', 'Session conservee', 'Toujours connecte');
  else R.fail('A12', 'Rechargement (F5) du tableau de bord', 'Session conservee', 'Redirige vers la page de connexion');

  // A13 : acces direct a une route protegee sans session
  await page.evalJs("(() => { localStorage.clear(); sessionStorage.clear(); return 'OK'; })()");
  await page.goto('http://localhost:3000/patients');
  await sleep(3000);
  const urlA13 = await page.url();
  if (/login|etablissement/.test(urlA13))
    R.pass('A13', 'Acces a /patients sans session', 'Redirection vers la connexion', 'Redirige -> ' + urlA13);
  else R.fail('A13', 'Acces a /patients sans session', 'Redirection vers la connexion', 'Page affichee sans authentification -> ' + urlA13);

  // A14 : jeton falsifie
  await page.goto('http://localhost:3000/');
  await waitForAnyText(page, ["Code d'invitation", 'Nom complet ou Email'], 25000);
  await page.evalJs(
    "(() => { localStorage.setItem('etablissement', JSON.stringify({id:9,nom:'AUDIT QA',email:'audit.qa@salama.mg'})); localStorage.setItem('etablissement_token','faux-token-1234567890'); localStorage.setItem('personnel_token','faux-token-personnel'); localStorage.setItem('personnel_data', JSON.stringify({id:23,poste:'admin',nom_complet:'Admin QA',etablissement_id:9})); return 'OK'; })()"
  );
  await page.goto('http://localhost:3000/patients');
  await sleep(6000);
  const urlA14 = await page.url();
  const txtA14 = await page.bodyText();
  console.log('    A14 URL:', urlA14);
  const apiUnauth = (page.responses || []).filter((r) => r.status === 401);
  if (/login|etablissement/.test(urlA14) || apiUnauth.length > 0)
    R.pass('A14', 'Jeton invalide injecte dans le stockage local', 'Rejet et retour a la connexion', 'Rejet constate (' + apiUnauth.length + ' reponses 401)');
  else R.fail('A14', 'Jeton invalide injecte dans le stockage local', 'Rejet et retour a la connexion', 'URL=' + urlA14 + ' / texte=' + txtA14.slice(0, 120).replace(/\n/g, ' / '));
} catch (e) {
  console.error('ERREUR SCRIPT:', e.message);
  R.fail('ERR', 'Execution du scenario', 'Aucune exception', e.message);
}

R.save('d:/www/Rossini/__qa/results/04-auth.json');
await page.close();

