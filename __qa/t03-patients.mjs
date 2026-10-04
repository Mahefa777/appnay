/** QA T03 — Patients : CRUD complet, validations, recherche, filtres */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
let createdId = null;
const uniq = Date.now().toString().slice(-6);
const NEW = { nom: 'QATEST' + uniq, prenom: 'Patient', sexe: 'F', age: 34, telephone: '0340011' + uniq, adresse: 'Analany' };

log('--- LISTE / RECHERCHE / FILTRES ---');
{
  const r = await req('GET', '/patients?per_page=5', H);
  (r.status === 200 ? pass : fail)('P01', 'GET /patients (liste paginée)', `status=${r.status} ${truncate(r.text, 100)}`);
  const pg = r.json?.data;
  (pg?.patients !== undefined ? pass : fail)('P02', 'Structure pagination', Object.keys(pg || {}).join(','));
  (pg?.patients?.length <= 5 ? pass : fail)('P03', 'per_page=5 respecté', `reçu=${pg?.patients?.length}`);
}
{
  const r = await req('GET', '/patients?per_page=9999', H);
  (r.status === 200 ? pass : warn)('P04', 'per_page aberrant (9999) borné', `status=${r.status} n=${r.json?.data?.patients?.length}`);
}
{
  const r = await req('GET', '/patients?sort_by=nom&sort_order=asc', H);
  (r.status === 200 ? pass : fail)('P05', 'Tri par nom ascendant', `status=${r.status} 1er=${r.json?.data?.patients?.[0]?.nom}`);
}
{
  const r = await req('GET', '/patients?sort_by=INJECTION', H);
  (r.status === 200 ? pass : fail)('P06', 'Colonne de tri inconnue sans erreur 500', `status=${r.status}`);
}
{
  const r = await req('GET', '/patients?search=QATEST' + uniq, H);
  (r.json?.data?.patients?.length === 1 ? pass : fail)('P07', 'Recherche par nom', `résultats=${r.json?.data?.patients?.length}`);
}
{
  const r = await req('GET', '/patients?search=ZZZ_AUCUN_XYZ', H);
  (r.json?.data?.patients?.length === 0 ? pass : warn)('P08', 'Recherche sans résultat -> liste vide', `résultats=${r.json?.data?.patients?.length}`);
}
{
  const r = await req('GET', '/patients?sexe=F&age_min=30&age_max=40', H);
  (r.status === 200 ? pass : fail)('P09', 'Filtres sexe + âge', `status=${r.status} n=${r.json?.data?.patients?.length}`);
}
{
  const r = await req('GET', '/patients?sexe=INCONNU', H);
  (r.status === 200 ? pass : fail)('P10', 'Filtre sexe invalide sans crash', `status=${r.status}`);
}

log('--- VALIDATION CREATION ---');
const badBodies = [
  ['P20', 'Nom manquant', { prenom: 'Test', sexe: 'M' }],
  ['P21', 'Prénom manquant', { nom: 'TEST', sexe: 'M' }],
  ['P22', 'Corps vide', {}],
  ['P23', 'Sexe invalide', { nom: 'X', prenom: 'Y', sexe: 'ZEBRE' }],
  ['P24', 'Âge négatif', { nom: 'X', prenom: 'Y', sexe: 'M', age: -5 }],
  ['P25', 'Âge non numérique', { nom: 'X', prenom: 'Y', sexe: 'M', age: 'cinquante' }],
  ['P26', 'Âge aberrant (9999)', { nom: 'X', prenom: 'Y', sexe: 'M', age: 9999 }],
  ['P27', 'Nom de 500 caractères', { nom: 'A'.repeat(500), prenom: 'Y', sexe: 'M' }],
  ['P28', 'Téléphone invalide', { nom: 'X', prenom: 'Y', sexe: 'M', telephone: 'abc' }],
  ['P29', 'Email invalide', { nom: 'X', prenom: 'Y', sexe: 'M', email: 'pas-un-email' }],
];
for (const [id, label, body] of badBodies) {
  const r = await req('POST', '/patients', { ...H, body });
  const rejected = [400, 422].includes(r.status);
  (rejected ? pass : fail)(id, `Creation refusee : ${label}`,
    rejected ? `status=${r.status} ${truncate(r.json?.errors ? JSON.stringify(r.json.errors) : r.text, 140)}`
            : `ACCEPTEE ! status=${r.status} (donnee invalide enregistree)`);
}

log('--- CREATION VALIDE ---');
{
  const r = await req('POST', '/patients', { ...H, body: NEW });
  ([200, 201].includes(r.status) ? pass : fail)('P30', 'Creation patient valide', `status=${r.status} ${truncate(r.text, 200)}`);
  createdId = r.json?.data?.patient?.id ?? r.json?.data?.id ?? r.json?.patient?.id;
  log(`  -> id=${createdId}`);
}
{
  const r = await req('POST', '/patients', { ...H, body: { ...NEW } });
  if ([200, 201].includes(r.status)) {
    warn('P31', 'Doublon exact (meme nom/prenom/telephone)', `ACCEPTE ! status=${r.status} — aucune detection de doublon`);
    const dupId = r.json?.data?.patient?.id ?? r.json?.data?.id;
    if (dupId) await req('DELETE', `/patients/${dupId}`, H);
  } else pass('P31', 'Doublon exact detecte', `status=${r.status} ${truncate(r.text, 120)}`);
}
{
  const r = await req('POST', '/patients', { ...H, body: { ...NEW, telephone: '0340099' + uniq } });
  const id2 = r.json?.data?.patient?.id ?? r.json?.data?.id;
  if (id2) {
    const g = async (id) => (await req('GET', `/patients/${id}`, H)).json?.data?.patient ?? (await req('GET', `/patients/${id}`, H)).json?.data;
    const d1 = await g(createdId), d2 = await g(id2);
log('--- CONSULTATION / MODIFICATION / SUPPRESSION ---');
{
  const r = await req('GET', `/patients/${createdId}`, H);
  (r.status === 200 ? pass : fail)('P40', 'GET /patients/{id}', `status=${r.status}`);
}
{
  const r = await req('PUT', `/patients/${createdId}`, { ...H, body: { ...NEW, adresse: 'Adresse MODIFIEE', age: 35 } });
  (r.status === 200 ? pass : fail)('P41', 'PUT /patients/{id}', `status=${r.status} ${truncate(r.text, 150)}`);
  const v = await req('GET', `/patients/${createdId}`, H);
  const j = v.json?.data?.patient ?? v.json?.data;
  (j?.adresse === 'Adresse MODIFIEE' ? pass : fail)('P42', 'Modification persistee (adresse)', `adresse=${j?.adresse}`);
  (String(j?.age) === '35' ? pass : fail)('P43', 'Modification persistee (age)', `age=${j?.age} type=${typeof j?.age}`);
}
{
  const r = await req('PUT', `/patients/${createdId}`, { ...H, body: { nom: '' } });
  ([400, 422].includes(r.status) ? pass : fail)('P44', 'PUT avec nom vide refuse', `status=${r.status} ${truncate(r.text, 150)}`);
  const v = await req('GET', `/patients/${createdId}`, H);
  const j = v.json?.data?.patient ?? v.json?.data;
  (j?.nom === NEW.nom ? pass : fail)('P45', 'Donnee non corrompue apres refus de validation', `nom=${j?.nom} (attendu ${NEW.nom})`);
}
{
  const r = await req('GET', '/patients/999999', H);
  (r.status === 404 ? pass : fail)('P46', 'GET /patients/999999 -> 404', `status=${r.status}`);
}
{
  const r = await req('GET', '/patients/abc', H);
  ([404, 422].includes(r.status) ? pass : fail)('P47', 'GET /patients/abc sans crash', `status=${r.status} ${truncate(r.text, 120)}`);
}
{
  const r = await req('PUT', '/patients/999999', { ...H, body: { nom: 'X' } });
  (r.status === 404 ? pass : fail)('P48', 'PUT /patients/999999 -> 404', `status=${r.status}`);
}
for (const [id, label, path] of [
  ['P50', 'GET /patients/{id}/dossier-medical', `patients/${createdId}/dossier-medical`],
  ['P51', 'GET /patients/{id}/medical-summary', `patients/${createdId}/medical-summary`],
  ['P52', 'GET /patients/{id}/appointments', `patients/${createdId}/appointments`],
  ['P53', 'GET /patients/search', 'patients/search?q=QA'],
  ['P54', 'GET /patients/statistics', 'patients/statistics'],
]) {
  const r = await req('GET', '/' + path, H);
  (r.status === 200 ? pass : fail)(id, label, `status=${r.status} ${truncate(r.text, 130)}`);
}
{
  const r = await req('DELETE', `/patients/${createdId}`, H);
  ([200, 204].includes(r.status) ? pass : fail)('P60', 'DELETE /patients/{id}', `status=${r.status} ${truncate(r.text, 150)}`);
  const v = await req('GET', `/patients/${createdId}`, H);
  (v.status === 404 ? pass : fail)('P61', 'Patient bien supprime (controle)', `status=${v.status}`);
}
{
  const r = await req('DELETE', `/patients/${createdId}`, H);
  (r.status === 404 ? pass : warn)('P62', 'Suppression repetee (idempotence)', `status=${r.status} ${truncate(r.text, 120)}`);
}
{
  const r = await req('POST', '/patients/bulk-update', { ...H, body: { ids: [999998], nom: 'X' } });
  ([200, 404, 422].includes(r.status) ? pass : warn)('P63', 'POST /patients/bulk-update', `status=${r.status} ${truncate(r.text, 130)}`);
}

save();
    (d1?.numero_dossier && d2?.numero_dossier && d1.numero_dossier !== d2.numero_dossier
      ? pass : warn)('P32', 'Numeros de dossier uniques auto-generes', `p1=${d1?.numero_dossier} p2=${d2?.numero_dossier}`);
    await req('DELETE', `/patients/${id2}`, H);
  } else warn('P32', 'Second patient non cree', `status=${r.status}`);
}