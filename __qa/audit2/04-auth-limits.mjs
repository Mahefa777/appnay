// 04 - Authentification, sessions, limites, regressions P12/P13/P14
import { say, call, ok, warn, listOf, R, H, ETAB_QA, MARK } from './lib.mjs';

say('A. CONNEXION PERSONNEL - cas nominaux et erreurs');
{ const r = await call('POST /personnel/login (mot de passe faux)', '/personnel/login',
    { method: 'POST', body: { login: 'qa.admin@salama.mg', password: 'mauvais-mot-de-passe' } });
  ok(r.status === 401, 'identifiants incorrects refuses', 'statut ' + r.status); }
{ const r = await call('POST /personnel/login (corps vide)', '/personnel/login', { method: 'POST', body: {} });
  console.log(`      corps vide -> ${r.status} ${r.text.slice(0, 120)}`);
  ok(r.status === 422, 'formulaire incomplet -> 422 (pas de 500)', 'statut ' + r.status); }
{ const r = await call('POST /personnel/login (email mal forme)', '/personnel/login',
    { method: 'POST', body: { login: 'pas-un-email', password: 'x' } });
  console.log(`      email mal forme -> ${r.status} ${r.text.slice(0, 120)}`); }
{ const r = await call('POST /personnel/login (compte inexistant)', '/personnel/login',
    { method: 'POST', body: { login: 'inexistant@salama.mg', password: 'audit1234' } });
  console.log(`      compte inexistant -> ${r.status} ${r.text.slice(0, 120)}`); }

say('B. CONNEXION ETABLISSEMENT - regression P13 (500 vs 422)');
{ const r = await call('POST /etablissement/login (corps vide)', '/etablissement/login', { method: 'POST', body: {} });
  console.log(`      corps vide -> ${r.status} ${r.text.slice(0, 130)}`);
  ok(r.status === 422, 'formulaire incomplet -> 422 (regression P13)', 'statut ' + r.status); }
{ const r = await call('POST /etablissement/login (email mal forme)', '/etablissement/login',
    { method: 'POST', body: { email: 'pas-un-email', password: 'x' } });
  console.log(`      email mal forme -> ${r.status} ${r.text.slice(0, 130)}`); }
{ const r = await call('POST /etablissement/login (mauvais mdp)', '/etablissement/login',
    { method: 'POST', body: { email: 'audit.qa@salama.mg', password: 'faux' } });
  console.log(`      mauvais mdp -> ${r.status} ${r.text.slice(0, 130)}`); }

say('C. TABLEAU DE BORD AVEC JETON ETABLISSEMENT - regression P14');
{ const { tokens } = await import('./lib.mjs');
  const h = { Authorization: `Bearer ${tokens.etab}`, 'X-Etablissement-Id': String(ETAB_QA) };
  const r = await call('GET /dashboard/stats (jeton etablissement)', '/dashboard/stats', { headers: h });
  ok(r.status === 200, 'dashboard accessible au jeton etablissement (P14)', 'statut ' + r.status + ' ' + r.text.slice(0, 90));
  const r2 = await call('GET /subscription/current (jeton etablissement)', '/subscription/current', { headers: h });
  console.log(`      abonnement courant -> ${r2.status} ${r2.text.slice(0, 160)}`);
  const r3 = await call('GET /subscription/current (jeton personnel admin)', '/subscription/current');
  console.log(`      abonnement courant (personnel) -> ${r3.status} ${r3.text.slice(0, 160)}`); }

say('D. LIMITATION DE DEBIT (throttle) sur /personnel/login');
{ let last = 0; for (let i = 0; i < 12; i++) {
    const r = await call(`tentative ${i + 1}/12 (mdp faux)`, '/personnel/login',
      { method: 'POST', body: { login: 'qa.admin@salama.mg', password: 'faux' } });
    last = r.status;
  }
  console.log(`      dernier statut apres 12 tentatives rapides: ${last}`);
  ok(last === 429, 'blocage apres tentatives repetees', 'statut ' + last); }

say('E. MONTANTS ABERRANTS - regression P12');
{ const pl = await call('GET /patients?per_page=1', '/patients?per_page=1');
  const p = listOf(pl)[0];
  const bad = [1e15, 999999999999, 'abc', -1, 0.001];
  for (const m of bad) {
    const r = await call(`POST /consultations montant=${m}`, '/consultations', { method: 'POST', body: {
      consultation_date: '2026-10-04', consultation_time: '09:00', patient_id: p?.id,
      nom: p?.nom, prenom: p?.prenom, age: 30, sexe: 'M', reason: MARK + ' test montant', montant: m } });
    console.log(`      montant=${m} -> ${r.status} ${r.text.slice(0, 100)}`);
    if (r.status === 500) ok(false, `montant ${m} provoque une erreur 500 (P12)`, r.text.slice(0, 80));
    const c = r.json?.data; if (c?.id) await call('nettoyage', `/consultations/${c.id}`, { method: 'DELETE' });
  } }

console.log(`\n=== RESUME 04 : ${R.pass.length} OK / ${R.fail.length} echecs ===`);
R.fail.forEach((f) => console.log('  ECHEC - ' + f.label + ' :: ' + f.note));