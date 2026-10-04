/** QA V-FINAL — Validation des corrections apres audit */
import { req, pass, fail, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const A = { token: s.staffToken, etabId: s.etabId };

log('=== P1 : acces sans jeton ===');
for (const [id, l, p] of [['V01','patients','/patients'],['V02','consultations','/consultations'],['V03','medicines','/medicines'],['V04','dashboard','/dashboard/stats'],['V05','parametres','/admin/parametres']]) {
  const r = await req('GET', p, { etabId: 9 });
  ([401,403].includes(r.status) ? pass : fail)(id, `En-tete X-Etablissement-Id seul sur ${l}`,
    [401,403].includes(r.status) ? `bloque (${r.status})` : `FUTILE ! ${r.status}`);
}
{
  const r = await req('GET', '/patients', { token: 'faux-jeton', etabId: 9 });
  (r.status === 401 ? pass : fail)('V06', 'Faux jeton', `status=${r.status}`);
}

log('=== P1 : traversee entre etablissements ===');
for (const [id, l, p] of [['V07','patients','/patients'],['V08','consultations','/consultations'],['V09','dashboard','/dashboard/stats']]) {
  const r = await req('GET', p, { token: s.staffToken, etabId: 1 });
  ([401,403].includes(r.status) ? pass : fail)(id, `Jeton etab9 + en-tete etab1 sur ${l}`,
    [401,403].includes(r.status) ? `bloque (${r.status})` : `FUTILE ! ${r.status}`);
}

log('=== Acces legitime preserve ===');
for (const [id, l, p] of [['V10','patients','/patients'],['V11','consultations','/consultations'],['V12','dashboard','/dashboard/stats'],['V13','parametres (admin)','/admin/parametres']]) {
  const r = await req('GET', p, A);
  (r.status === 200 ? pass : fail)(id, `Admin : ${l}`, `status=${r.status}`);
}

log('=== P2 : parametres reserves a l admin ===');
for (const nom of ['QA Medecin', 'QA Infirmiere']) {
  const u = await req('POST', '/personnel/login', { etabId: s.etabId, token: s.etabToken, body: { etablissement_id: s.etabId, nom_complet: nom, password: 'audit1234' } });
  if (u.status !== 200) { fail('V14', `Connexion ${nom}`, 'KO'); continue; }
  const H = { token: u.json.token, etabId: s.etabId };
  const g = await req('GET', '/admin/parametres', H);
  const w = await req('PUT', '/admin/parametres', { ...H, body: { ville: 'TEST_INTERDIT' } });
  const ok = g.status === 200 && w.status === 403;
  (ok ? pass : fail)(`V14${nom.slice(-3)}`, `${nom} : lecture OK mais ecriture refusee`,
    `GET=${g.status} PUT=${w.status}` + (w.status !== 403 ? ' — ECRITURE AUTORISEE !' : ''));
}

log('=== P4 : rendez-vous ===');
const pl = await req('GET', '/patients?per_page=1', A);
const pat = pl.json?.data?.patients?.[0];
if (pat) {
  const r = await req('POST', '/rdv', { ...A, body: { id_patient: pat.id, id_utilisateur: s.personnel?.id, date_rdv: '2026-11-15', heure_rdv: '09:00:00', motif: 'Verification finale', statut: 'planifié' } });
  (r.status === 201 ? pass : fail)('V20', 'Creation RDV acceptee', `status=${r.status} ${truncate(r.json?.message || r.text, 100)}`);
  const list = await req('GET', '/rdv', A);
  const items = list.json?.data?.data || list.json?.data || [];
  const trouve = Array.isArray(items) && items.some((x) => x.motif === 'Verification finale');
  (trouve ? pass : fail)('V21', 'RDV retrouve dans la liste (persistance)', trouve ? 'present et rattache' : 'ABSENT — persistance en echec');
  const x = Array.isArray(items) ? items.find((y) => y.motif === 'Verification finale') : null;
  if (x?.id) {
    (String(x.etablissement_id) === String(s.etabId) ? pass : fail)('V22', 'RDV rattache au bon etablissement', `etablissement_id=${x.etablissement_id}`);
    const d = await req('DELETE', `/rdv/${x.id}`, A);
    (d.status === 200 ? pass : warn)('V23', 'Suppression du RDV de test', `status=${d.status}`);
  }
}

log('=== P5 : limite d abonnement ===');
{
  const r = await req('POST', '/patients', { ...A, body: { nom: 'LIMITE', prenom: 'Test', sexe: 'M', age: 30, phone: '0340000000' } });
  const limiteAtteinte = r.status === 403 && /LIMITE|limite/i.test(r.text);
  (r.status === 201 || limiteAtteinte ? pass : fail)('V30', 'Creation patient : limite geree',
    r.status === 201 ? 'acceptee (Premium sans limite)' : `refusee (${r.status}) ${truncate(r.json?.message || '', 90)}`);
  if (r.status === 201) {
    const id = r.json?.data?.patient?.id ?? r.json?.data?.id;
    await req('DELETE', `/patients/${id}`, A);
  }
}

log('=== P7 : routes statiques ===');
for (const [id, p] of [['V40','/consultations/by-date'],['V41','/medicines/stock-alerts']]) {
  const r = await req('GET', p, A);
  (r.status === 200 ? pass : fail)(id, `Route ${p} accessible`, `status=${r.status} ${truncate(r.text, 90)}`);
}

log('=== P11 : CORS ===');
{
  const r = await req('GET', '/patients', { etabId: 9, headers: { Origin: 'https://site-malveillant.example' } });
  const acao = r.headers.get('access-control-allow-origin');
  (!acao || acao === 'null' ? pass : fail)('V50', 'Origine non autorisee non reflechee',
    acao ? `renvoye: ${acao}` : 'aucun en-tete (correct)');
}
{
  const r = await req('GET', '/patients', { ...A, headers: { Origin: 'http://localhost:3000' } });
  const acao = r.headers.get('access-control-allow-origin');
  (acao === 'http://localhost:3000' ? pass : fail)('V51', 'Origine legitime acceptee', `Allow-Origin=${acao}`);
}

log('=== P14 : dashboard avec jeton etablissement ===');
{
  const r = await req('GET', '/dashboard/stats', { token: s.etabToken });
  (r.status === 200 ? pass : fail)('V60', 'Dashboard via jeton etablissement (plus de 500)', `status=${r.status}`);
}

log('=== Endpoint public preserve ===');
{
  const r = await req('GET', '/platform/info');
  (r.status === 200 ? pass : fail)('V61', '/platform/info accessible sans jeton', `status=${r.status}`);
}

save();