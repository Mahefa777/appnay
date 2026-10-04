/** QA T04 — Consultations : CRUD, validations, relations, cycles de vie */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };

// Recupere un patient existant de l etab QA
const pl = await req('GET', '/patients?per_page=1', H);
const patient = pl.json?.data?.patients?.[0];
log(`Patient de test : id=${patient?.id} ${patient?.nom} ${patient?.prenom}`);
if (!patient) { log('IMPOSSIBLE de continuer sans patient'); save(); process.exit(0); }

const today = new Date().toISOString().slice(0, 10);
let consId = null;

log('--- LISTE ---');
for (const [id, label, url] of [
  ['C01', 'GET /consultations', '/consultations'],
  ['C02', 'GET /consultations/statistiques', '/consultations/statistiques'],
  ['C03', 'GET /consultations/by-date?date=aujourdhui', '/consultations/by-date?date=' + today],
  ['C04', 'GET /consultations/patient/{id}', `/consultations/patient/${patient.id}`],
]) {
  const r = await req('GET', url, H);
  (r.status === 200 ? pass : fail)(id, label, `status=${r.status} ${truncate(r.text, 150)}`);
}
{
  // La route /consultations/by-date est declaree AVANT /{id} ? On verifie l ordre effectif.
  const r = await req('GET', '/consultations/by-date', H);
  if (r.status === 404) {
    fail('C05', 'GET /consultations/by-date sans parametre', '404 — route capturee par /consultations/{id} (ordre de declaration incorrect)');
  } else pass('C05', 'GET /consultations/by-date sans parametre', `status=${r.status}`);
}
{
  const r = await req('GET', '/consultations/by-date?date=2026-10-02', H);
  (r.status === 200 ? pass : fail)('C06', 'GET /consultations/by-date?date=2026-10-02', `status=${r.status} ${truncate(r.text, 120)}`);
}

log('--- VALIDATION CREATION (noms de champs reels : consultation_time, reason, nom, prenom, age, sexe) ---');
const base = (o = {}) => ({ patient_id: patient.id, consultation_date: today, consultation_time: '09:30', reason: 'Motif QA', nom: patient.nom, prenom: patient.prenom, age: patient.age ?? 30, sexe: patient.sexe ?? 'M', ...o });
const bad2 = [
  ['C10', 'Corps vide', {}],
  ['C11', 'reason manquant', base({ reason: undefined })],
  ['C12', 'patient_id inexistant', base({ patient_id: 999999 })],
  ['C13', 'Date invalide (32/13/2020)', base({ consultation_date: '32/13/2020' })],
  ['C14', 'Date impossible (2020-02-30)', base({ consultation_date: '2020-02-30' })],
  ['C15', 'Heure invalide (25:99)', base({ consultation_time: '25:99' })],
  ['C16', 'Heure invalide (99:99)', base({ consultation_time: '99:99' })],
  ['C17', 'Heure non numerique', base({ consultation_time: 'abc' })],
  ['C18', 'Date future (2099)', base({ consultation_date: '2099-01-01' })],
  ['C1A', 'age > 150', base({ age: 200 })],
  ['C1B', 'age non numerique', base({ age: 'cinquante' })],
  ['C1C', 'sexe invalide', base({ sexe: 'ZEBRE' })],
  ['C1D', 'statut invalide', base({ statut: 'statut_inexistant' })],
  ['C1E', 'statut_paiement invalide', base({ statut_paiement: 'volontaire' })],
  ['C1F', 'montant negatif', base({ montant: -500 })],
  ['C1G', 'montant non numerique', base({ montant: 'gratuit' })],
  ['C1H', 'reason > 255 caracteres', base({ reason: 'R'.repeat(300) })],
  ['C1I', 'dpa avant ddr', base({ ddr: '2026-01-10', dpa: '2026-01-01' })],
  ['C1J', 'notes > 2000 caracteres', base({ notes: 'N'.repeat(2100) })],
  ['C1K', 'poids > 500 kg', base({ poids: 900 })],
  ['C1L', 'consultation_fee negatif', base({ consultation_fee: -10 })],
];
for (const [id, label, body] of bad2) {
  const r = await req('POST', '/consultations', { ...H, body });
  const rejected = [400, 404, 422].includes(r.status);
  const err = r.json?.errors ? Object.entries(r.json.errors).map(([k, v]) => k + ': ' + v[0]).join(' ; ').slice(0, 120)
    : truncate(r.json?.message || r.text, 120);
  (rejected ? pass : fail)(id, `Refuse : ${label}`,
    rejected ? `status=${r.status} ${err}` : `ACCEPTE ! status=${r.status} id=${r.json?.data?.consultation?.id ?? r.json?.data?.id} — DONNEE INVALID EN BASE`);
}

log('--- CREATION VALIDE ---');
{
  const r = await req('POST', '/consultations', { ...H, body: base({ diagnostic: 'Diagnostic QA', statut: 'consultation_generale', montant: 50000, statut_paiement: 'paye' }) });
  ([200, 201].includes(r.status) ? pass : fail)('C20', 'Creation consultation valide', `status=${r.status} ${truncate(r.text, 250)}`);
  consId = r.json?.data?.consultation?.id ?? r.json?.data?.id ?? r.json?.consultation?.id;
  log(`  -> consultation id=${consId}`);
}
if (!consId) {
  log('  (creation impossible, tests de modification/suppression ignores)');
  save(); process.exit(0);
}

log('--- LECTURE / MODIFICATION ---');
{
  const r = await req('GET', `/consultations/${consId}`, H);
  (r.status === 200 ? pass : fail)('C30', 'GET /consultations/{id}', `status=${r.status}`);
  const c = r.json?.data?.consultation ?? r.json?.data;
  (String(c?.patient_id) === String(patient.id) ? pass : fail)('C31', 'Relation patient conservee', `patient_id=${c?.patient_id}`);
}
{
  const r = await req('PUT', `/consultations/${consId}`, { ...H, body: { motif: 'Motif MODIFIE QA', diagnostic: 'Diagnostic modifie' } });
  (r.status === 200 ? pass : fail)('C32', 'PUT /consultations/{id}', `status=${r.status} ${truncate(r.text, 180)}`);
  const v = await req('GET', `/consultations/${consId}`, H);
  const c = v.json?.data?.consultation ?? v.json?.data;
  (String(c?.motif).includes('MODIFIE') ? pass : fail)('C33', 'Modification persistee', `motif=${c?.motif}`);
}
{
  const r = await req('PUT', `/consultations/${consId}`, { ...H, body: { patient_id: 999999 } });
  const v = await req('GET', `/consultations/${consId}`, H);
  const c = v.json?.data?.consultation ?? v.json?.data;
  (String(c?.patient_id) === String(patient.id)
    ? pass : fail)('C34', 'Patient non casse par un patient_id invalide', `patient_id apres=${c?.patient_id} (statut PUT=${r.status})`);
}
{
  const r = await req('GET', '/consultations/999999', H);
  (r.status === 404 ? pass : fail)('C35', 'GET /consultations/999999 -> 404', `status=${r.status}`);
}
{
  const r = await req('DELETE', '/consultations/999999', H);
  (r.status === 404 ? pass : fail)('C36', 'DELETE /consultations/999999 -> 404', `status=${r.status}`);
}

log('--- SUPPRESSION ---');
{
  const r = await req('DELETE', `/consultations/${consId}`, H);
  ([200, 204].includes(r.status) ? pass : fail)('C40', 'DELETE /consultations/{id}', `status=${r.status} ${truncate(r.text, 180)}`);
  const v = await req('GET', `/consultations/${consId}`, H);
  (v.status === 404 ? pass : fail)('C41', 'Consultation bien supprimee', `status apres=${v.status}`);
  const cnt = await req('GET', `/consultations/patient/${patient.id}`, H);
  const arr = cnt.json?.data?.consultations || cnt.json?.data?.data || cnt.json?.data || [];
  (Array.isArray(arr) && !arr.some((x) => String(x.id) === String(consId))
    ? pass : fail)('C42', 'Consultation absente de la liste du patient', `presente=${Array.isArray(arr) && arr.some((x) => String(x.id) === String(consId))}`);
}

save();