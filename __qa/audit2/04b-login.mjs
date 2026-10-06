// 04b - Connexion personnel avec le schema reel (etablissement_id, nom_complet, password)
import { say, call, ok, warn, listOf, R, H, ETAB_QA, MARK } from './lib.mjs';

say('A. LOGIN PERSONNEL - schema reel');
{ const r = await call('POST /personnel/login (QA Admin, bon mdp ?)', '/personnel/login',
    { method: 'POST', body: { etablissement_id: ETAB_QA, nom_complet: 'Admin QA', password: 'audit1234' } });
  console.log(`      -> ${r.status} ${r.text.slice(0, 200)}`); }
{ const r = await call('POST /personnel/login (QA Medecin)', '/personnel/login',
    { method: 'POST', body: { etablissement_id: ETAB_QA, nom_complet: 'Medecin QA', password: 'audit1234' } });
  console.log(`      -> ${r.status} ${r.text.slice(0, 200)}`); }
{ const r = await call('POST /personnel/login (mauvais mdp)', '/personnel/login',
    { method: 'POST', body: { etablissement_id: ETAB_QA, nom_complet: 'Admin QA', password: 'faux-faux-faux' } });
  console.log(`      -> ${r.status} ${r.text.slice(0, 160)}`);
  ok(r.status === 401, 'mot de passe incorrect -> 401', 'statut ' + r.status); }
{ const r = await call('POST /personnel/login (personnel d un autre etablissement)', '/personnel/login',
    { method: 'POST', body: { etablissement_id: 1, nom_complet: 'Admin QA', password: 'audit1234' } });
  console.log(`      cross-etablissement -> ${r.status} ${r.text.slice(0, 160)}`); }
{ const r = await call('POST /personnel/login (corps vide)', '/personnel/login', { method: 'POST', body: {} });
  ok(r.status === 422, 'corps vide -> 422', 'statut ' + r.status); }

say('B. INSCRIPTION PERSONNEL');
{ const r = await call('POST /personnel/register (corps vide)', '/personnel/register', { method: 'POST', body: {} });
  console.log(`      corps vide -> ${r.status} ${r.text.slice(0, 140)}`); }
{ const r = await call('POST /personnel/register (doublon compte existant)', '/personnel/register', { method: 'POST', body: {
    etablissement_id: ETAB_QA, nom: 'QA', prenom: 'Medecin', email: 'qa.admin@salama.mg', poste: 'medecin', password: 'Test1234!' } });
  console.log(`      doublon -> ${r.status} ${r.text.slice(0, 160)}`); }

say('C. REINITIALISATION / CHANGEMENT DE MOT DE PASSE');
{ const r = await call('POST /auth/forgot-password (email inexistant)', '/auth/forgot-password',
    { method: 'POST', body: { email: 'inexistant@salama.mg' } });
  console.log(`      -> ${r.status} ${r.text.slice(0, 140)}`); }
{ const r = await call('POST /auth/reset-password (token bidon)', '/auth/reset-password',
    { method: 'POST', body: { email: 'qa.admin@salama.mg', token: 'bidon', password: 'Nouveau123!' } });
  console.log(`      -> ${r.status} ${r.text.slice(0, 140)}`); }

console.log(`\n=== RESUME 04b : ${R.pass.length} OK / ${R.fail.length} echecs ===`);
R.fail.forEach((f) => console.log('  ECHEC - ' + f.label + ' :: ' + f.note));