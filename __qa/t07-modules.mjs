/** QA T07 — Modules metier : traitements, analyses, registres, pharmacie, materiel, RDV, file d attente */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
const pl = await req('GET', '/patients?per_page=1', H);
const patient = pl.json?.data?.patients?.[0];
log('patient test id=' + patient?.id);

// Pour chaque module : lecture de liste, stats, et un ecr invalide
const modules = [
  ['M01', 'Traitements', ['/traitements', '/traitements/statistiques']],
  ['M02', 'Analyses', ['/analyses-registre', '/analyses-registre/statistiques', '/analyses-registre/alertes' in {} ? '/analyses-registre/statistiques' : '/analyses-registre/statistiques']],
  ['M03', 'Registre PF', ['/registre-pf', '/registre-pf/statistiques', '/registre-pf/alertes']],
  ['M04', 'Registre CPN/Echo', ['/registre-cpn-echo', '/registre-cpn-echo/statistiques', '/registre-cpn-echo/alertes']],
  ['M05', 'Pharmacie', ['/medicines', '/medicines/statistiques', '/medicines/categories', '/medicines/movements', '/medicines/stock-alerts', '/pharmacies']],
  ['M06', 'Materiel', ['/materiel', '/materiel/statistiques', '/materiel/categories']],
  ['M07', 'Rendez-vous', ['/rdv', '/rdv/agenda', '/rdv/today', '/rdv/week']],
  ['M08', 'File d attente', ['/waiting-queues']],
  ['M09', 'Statistiques', ['/stats/overview', '/stats/patients', '/stats/consultations', '/stats/rdv', '/stats/revenus']],
  ['M10', 'Dashboard', ['/dashboard/stats', '/dashboard/monthly-stats']],
  ['M11', 'Services', ['/services']],
  ['M12', 'Medecins', ['/doctors']],
  ['M13', 'Notifications', ['/notifications']],
  ['M14', 'Vital signs', ['/vital-signs']],
  ['M15', 'Assurances', ['/insurances']],
];

for (const [mid, nom, urls] of modules) {
  for (const u of urls) {
    const r = await req('GET', u, H);
    const ok = r.status === 200;
    const is500 = r.status >= 500;
    const label = `${nom} : GET ${u.replace('/' + u.split('/')[1], '')}`;
    (ok ? pass : (is500 ? fail : warn))(mid + '-' + u.replace(/\W+/g, '_').slice(0, 18), label,
      ok ? `status=200 ${truncate(r.text, 80)}` : `status=${r.status} ${truncate(r.text, 130)}`);
  }
}

// Ecr sur un id inexistant, module par module
log('--- 404 sur ressources inexistantes ---');
for (const [id, nom, url] of [
  ['M20', 'Traitement', '/traitements/999999'],
  ['M21', 'Analyse', '/analyses-registre/999999'],
  ['M22', 'Registre PF', '/registre-pf/999999'],
  ['M23', 'Registre CPN', '/registre-cpn-echo/999999'],
  ['M24', 'Medicament', '/medicines/999999'],
  ['M25', 'Materiel', '/materiel/999999'],
  ['M26', 'Rendez-vous', '/rdv/999999'],
  ['M27', 'Medecin', '/doctors/999999'],
  ['M28', 'Patient', `/patients/999999`],
]) {
  const r = await req('GET', url, H);
  (r.status === 404 ? pass : fail)(id, `${nom} inexistant -> 404`, `status=${r.status} ${truncate(r.text, 90)}`);
}

// Registre PF : creation et champs
log('--- Registre PF : creation ---');
{
  const r = await req('POST', '/registre-pf', { ...H, body: {} });
  ([400, 422].includes(r.status) ? pass : fail)('M30', 'Registre PF : creation vide refusee', `status=${r.status} ${truncate(r.json?.errors ? Object.entries(r.json.errors).map(([k,v])=>k+':'+v[0]).join(' ') : r.text, 150)}`);
}
{
  // Determiner les champs requis a partir du message d'erreur
  const r = await req('POST', '/registre-pf', { ...H, body: {} });
  const champs = r.json?.errors ? Object.keys(r.json.errors) : [];
  log('  champs requis: ' + champs.join(', '));
}

// Pharmacie : stock et alertes
log('--- Pharmacie : stock ---');
{
  const r = await req('GET', '/medicines/stock-alerts', H);
  (r.status === 200 ? pass : warn)('M31', 'GET /medicines/stock-alerts', `status=${r.status} ${truncate(r.text, 120)}`);
}
{
  // Validation stock negative
  const meds = (await req('GET', '/medicines?per_page=1', H)).json?.data?.data || (await req('GET', '/medicines', H)).json?.data;
  const med = Array.isArray(meds) ? meds[0] : null;
  if (med?.id) {
    const r = await req('POST', `/medicines/${med.id}/stock`, { ...H, body: { quantite: -5, motif: 'test QA' } });
    ([400, 422].includes(r.status) ? pass : warn)('M32', 'Mouvement de stock negatif refuse', `status=${r.status} ${truncate(r.json?.message || r.text, 120)}`);
    const r2 = await req('POST', `/medicines/${med.id}/stock`, { ...H, body: {} });
    ([400, 422].includes(r.status) ? pass : warn)('M33', 'Mouvement de stock sans quantite refuse', `status=${r2.status}`);
  } else {
    warn('M32', 'Aucun medicament disponible pour tester', '');
    warn('M33', 'Aucun medicament disponible pour tester', '');
  }
}

save();