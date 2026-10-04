/** QA T08 — Permissions par role (infirmiere, medecin, pharmacien) + routes protegees */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const adminH = { token: s.staffToken, etabId: s.etabId };

async function as(staffName) {
  const r = await req('POST', '/personnel/login', {
    etabId: s.etabId, token: s.etabToken,
    body: { etablissement_id: s.etabId, nom_complet: staffName, password: 'audit1234' },
  });
  return r.status === 200 ? { token: r.json.token, H: { token: r.json.token, etabId: s.etabId }, poste: r.json.personnel?.poste } : null;
}

const roles = {};
for (const n of ['QA Medecin', 'QA Infirmiere', 'QA Pharmacien']) {
  roles[n] = await as(n);
  log(`${n}: ${roles[n] ? 'connecte (poste=' + roles[n].poste + ')' : 'ECHEC'}`);
}

if (!roles['QA Infirmiere'] || !roles['QA Medecin']) {
  warn('R00', 'Roles non disponibles', 'Tests de permissions incomplets');
} else {
  log('--- Acces aux fonctions d administration selon le role ---');
  const adminOnly = [
    ['R01', 'GET /billing/catalog', '/billing/catalog'],
    ['R02', 'GET /financial-audit-logs', '/financial-audit-logs'],
    ['R03', 'GET /personnel (liste)', '/personnel'],
    ['R04', 'GET /admin/parametres', '/admin/parametres'],
    ['R05', 'GET /utilisateurs/liste', '/utilisateurs/liste'],
  ];
  for (const [id, label, url] of adminOnly) {
    const a = await req('GET', url, adminH);
    const m = await req('GET', url, roles['QA Medecin'].H);
    const i = await req('GET', url, roles['QA Infirmiere'].H);
    const blockedM = m.status === 403, blockedI = i.status === 403;
    const ok = (a.status === 200 || a.status === 404) && (blockedM || m.status === 404) && (blockedI || i.status === 404);
    (ok ? pass : warn)(id, `${label} : reserve a l admin`,
      `admin=${a.status} medecin=${m.status} infirmiere=${i.status}`);
  }

  log('--- Fonctions metier accessibles a tous les roles ---');
  const shared = [
    ['R10', 'GET /patients', '/patients'],
    ['R11', 'GET /consultations', '/consultations'],
    ['R12', 'GET /dashboard/stats', '/dashboard/stats'],
    ['R13', 'GET /statistiques patients', '/patients/statistics'],
  ];
  for (const [id, label, url] of shared) {
    const m = await req('GET', url, roles['QA Medecin'].H);
    const i = await req('GET', url, roles['QA Infirmiere'].H);
    (m.status === 200 && i.status === 200 ? pass : fail)(id, `${label} : accessible medecin ET infirmiere`,
      `medecin=${m.status} infirmiere=${i.status}`);
  }

  log('--- Un infirmier peut-il creer un patient ? (ecriture) ---');
  {
    const uniq = Date.now().toString().slice(-5);
    const r = await req('POST', '/patients', { ...roles['QA Infirmiere'].H, body: { nom: 'QAINF' + uniq, prenom: 'Test', sexe: 'F', age: 30, phone: '03400' + uniq + '00' } });
    const ok = [200, 201].includes(r.status);
    (ok ? pass : fail)('R20', 'Infirmiere : creation de patient', ok ? `autorisee (status=${r.status})` : `refusee status=${r.status}`);
    if (ok) {
      const id = r.json?.data?.patient?.id ?? r.json?.data?.id;
      // Verification de l'etablissement d affectation
      const g = await req('GET', `/patients/${id}`, adminH);
      const p = g.json?.data?.patient ?? g.json?.data;
      (String(p?.etablissement_id) === String(s.etabId) ? pass : fail)('R21', 'Patient cree par l infirmiere rattache au bon etablissement',
        `etablissement_id=${p?.etablissement_id} (attendu ${s.etabId})`);
      await req('DELETE', `/patients/${id}`, adminH);
      log('  patient de test supprime id=' + id);
    }
  }

  log('--- Un medecin peut-il supprimer un patient ? (action sensible) ---');
  {
    const uniq = Date.now().toString().slice(-5);
    const c = await req('POST', '/patients', { ...adminH, body: { nom: 'QAMED' + uniq, prenom: 'Test', sexe: 'M', age: 30, phone: '03400' + uniq + '11' } });
    const id = c.json?.data?.patient?.id ?? c.json?.data?.id;
    if (id) {
      const d = await req('DELETE', `/patients/${id}`, roles['QA Medecin'].H);
      log(`  DELETE /patients/${id} par medecin -> ${d.status}`);
      const still = await req('GET', `/patients/${id}`, adminH);
      const deleted = still.status === 404;
      (deleted ? warn : pass)('R22', 'Medecin : suppression de patient',
        deleted
          ? `AUTORISEE (status=${d.status}) — suppressionmedicale par un medecin, action sensible`
          : `refusee (status=${d.status})`);
      if (deleted) log('  (patient supprime par le medecin — nettoye)');
    } else warn('R22', 'Patient de test non cree', `status=${c.status}`);
  }

  log('--- Pharmacien : acces au catalogue et au stock ---');
  if (roles['QA Pharmacien']) {
    for (const [id, label, url] of [['R30', 'GET /medicines', '/medicines'], ['R31', 'GET /pharmacies', '/pharmacies'], ['R32', 'GET /medicines/statistiques', '/medicines/statistiques']]) {
      const r = await req('GET', url, roles['QA Pharmacien'].H);
      (r.status === 200 ? pass : fail)(id, `Pharmacien : ${label}`, `status=${r.status}`);
    }
    const r = await req('GET', '/billing/catalog', roles['QA Pharmacien'].H);
    log(`  pharmacien sur /billing/catalog -> ${r.status}`);
  }
}

save();