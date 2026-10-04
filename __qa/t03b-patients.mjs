/** QA T03b — Patients : CRUD avec les NOM REELS des champs (phone, pas telephone) */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
const uniq = Date.now().toString().slice(-6);
const NEW = { nom: 'QATEST' + uniq, prenom: 'Patient', sexe: 'F', age: 34, phone: '0340011' + uniq, adresse: 'Analany' };
let createdId = null;
log('Champs acceptes par l API = nom, prenom, sexe, age, phone (et NON telephone)');

log('--- VALIDATION : chaque regle testee isolement ---');
const badBodies = [
  ['P20', 'Nom manquant', { prenom: 'Test', sexe: 'M', age: 30, phone: '0340000000' }],
  ['P21', 'Prenom manquant', { nom: 'TEST', sexe: 'M', age: 30, phone: '0340000000' }],
  ['P22', 'Age manquant', { nom: 'TEST', prenom: 'Y', sexe: 'M', phone: '0340000000' }],
  ['P23', 'Sexe invalide', { nom: 'X', prenom: 'Y', sexe: 'ZEBRE', age: 30, phone: '0340000000' }],
  ['P24', 'Age negatif', { nom: 'X', prenom: 'Y', sexe: 'M', age: -5, phone: '0340000000' }],
  ['P25', 'Age non numerique', { nom: 'X', prenom: 'Y', sexe: 'M', age: 'cinquante', phone: '0340000000' }],
  ['P26', 'Age aberrant (9999)', { nom: 'X', prenom: 'Y', sexes: 'M', age: 9999, phone: '0340000000' }],
  ['P27', 'Nom de 500 caracteres', { nom: 'A'.repeat(500), prenom: 'Y', sexe: 'M', age: 30, phone: '0340000000' }],
  ['P28', 'Phone invalide (lettres)', { nom: 'X', prenom: 'Y', sexe: 'M', age: 30, phone: 'abc' }],
  ['P29', 'Email invalide', { nom: 'X', prenom: 'Y', sexe: 'M', age: 30, phone: '0340000000', email: 'pas-un-email' }],
  ['P2A', 'Phone trop court', { nom: 'X', prenom: 'Y', sexe: 'M', age: 30, phone: '1' }],
  ['P2B', 'Age = 0 (bebe)', { nom: 'X', prenom: 'Y', sexe: 'M', age: 0, phone: '0340000000' }],
  ['P2C', 'Sexe minuscule (m)', { nom: 'X', prenom: 'Y', sexe: 'm', age: 30, phone: '0340000000' }],
  ['P2D', 'Injection SQL dans nom', { nom: "'; DROP TABLE patients; --", prenom: 'Y', sexe: 'M', age: 30, phone: '0340000000' }],
  ['P2E', 'XSS dans prenom', { nom: 'X', prenom: '<script>alert(1)</script>', sexe: 'M', age: 30, phone: '0340000000' }],
];
for (const [id, label, body] of badBodies) {
  const r = await req('POST', '/patients', { ...H, body });
  const rejected = [400, 422].includes(r.status);
  const err = r.json?.errors ? Object.entries(r.json.errors).map(([k, v]) => k + ': ' + v[0]).join(' ; ').slice(0, 130) : truncate(r.text, 130);
  (rejected ? pass : fail)(id, `Refuse : ${label}`,
    rejected ? `status=${r.status} ${err}` : `ACCEPTE ! status=${r.status} id=${r.json?.data?.patient?.id ?? r.json?.data?.id} — DONNEE INVALID EN BASE`);
}

log('--- CREATION VALIDE ---');
{
  const r = await req('POST', '/patients', { ...H, body: NEW });
  ([200, 201].includes(r.status) ? pass : fail)('P30', 'Creation patient valide', `status=${r.status} ${truncate(r.text, 250)}`);
  createdId = r.json?.data?.patient?.id ?? r.json?.data?.id ?? r.json?.patient?.id;
  log(`  -> id=${createdId}`);
}

log('--- DOUBLONS / CONFLITS ---');
{
  const r = await req('POST', '/patients', { ...H, body: { ...NEW } });
  if ([200, 201].includes(r.status)) {
    const dupId = r.json?.data?.patient?.id ?? r.json?.data?.id;
    warn('P31', 'Doublon exact accepte (meme nom+prenom+phone)', `status=${r.status} id=${dupId} — pas de detection de doublon`);
    if (dupId) await req('DELETE', `/patients/${dupId}`, H);
  } else pass('P31', 'Doublon exact detecte', `status=${r.status} ${truncate(r.json?.message || r.text, 120)}`);
}
{
  const r = await req('POST', '/patients', { ...H, body: { ...NEW, phone: '0340099' + uniq } });
  const id2 = r.json?.data?.patient?.id ?? r.json?.data?.id;
  if (id2) {
    const g = async (id) => { const v = await req('GET', `/patients/${id}`, H); return v.json?.data?.patient ?? v.json?.data; };
    const d1 = await g(createdId), d2 = await g(id2);
    log(`  dossiers: p1=${d1?.numero_dossier} p2=${d2?.numero_dossier}`);
    (d1?.numero_dossier && d2?.numero_dossier && d1.numero_dossier !== d2.numero_dossier
      ? pass : warn)('P32', 'Numeros de dossier uniques', `p1=${d1?.numero_dossier} p2=${d2?.numero_dossier}`);
    await req('DELETE', `/patients/${id2}`, H);
  } else warn('P32', 'Second patient non cree', `status=${r.status} ${truncate(r.text, 150)}`);
}
{
  const r = await req('GET', '/patients?search=QATEST' + uniq, H);
  (r.json?.data?.patients?.length >= 1 ? pass : fail)('P33', 'Patient cree retrouve par recherche', `n=${r.json?.data?.patients?.length}`);
}
{
  const r = await req('GET', '/patients?search=' + encodeURIComponent(NEW.phone), H);
  (r.json?.data?.patients?.length >= 1 ? pass : fail)('P34', 'Recherche par telephone', `n=${r.json?.data?.patients?.length}`);
}
{
  const r = await req('GET', '/patients?sexe=F&age_min=30&age_max=40', H);
  const found = (r.json?.data?.patients || []).some((p) => p.id === createdId);
  (found ? pass : fail)('P35', 'Filtre sexe+age retrouve le patient cree', `n=${r.json?.data?.patients?.length} contient=${found}`);
}

save();