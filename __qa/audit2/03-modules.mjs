// 03 - Modules metier : RDV, consultations, factures, pharmacie, materiel, registres
import { say, call, ok, warn, listOf, R, H, ETAB_QA, MARK } from './lib.mjs';

say('A. RENDEZ-VOUS (regression P4 du rapport precedent)');
{ const r = await call('GET /rdv', '/rdv');
  console.log(`      ${listOf(r).length} rendez-vous visibles`);
  console.log(`      meta: ${JSON.stringify(r.json?.data?.pagination ?? r.json?.meta ?? null).slice(0, 140)}`); }
for (const p of ['/rdv/agenda', '/rdv/today', '/rdv/week']) {
  const { status } = await call(`GET ${p}`, p);
  ok(status === 200, `route statique ${p}`, 'statut ' + status); }
{ const { status } = await call('GET /rdv/999999', '/rdv/999999');
  ok(status === 404, 'rdv inexistant -> 404', 'statut ' + status); }
{ const pl = await call('GET /patients?per_page=1', '/patients?per_page=1');
  const patient = listOf(pl)[0];
  const body = { patient_id: patient?.id, medecin_id: 24, date: '2026-12-01', heure: '09:00',
    motif: MARK + ' motif', type: 'consultation' };
  const r = await call('POST /rdv (creation)', '/rdv', { method: 'POST', body });
  ok(r.status === 200 || r.status === 201, 'creation rdv', 'statut ' + r.status + ' ' + r.text.slice(0, 140));
  const created = listOf(r)[0] ?? r.json?.data?.rdv ?? r.json?.rdv ?? r.json?.data;
  const rid = created?.id;
  console.log(`      rdv cree id=${rid} etablissement_id=${created?.etablissement_id}`);
  if (rid) {
    const re = await call('GET /rdv (le rdv est-il visible dans la liste ?)', '/rdv');
    const visible = JSON.stringify(re.json).includes(String(rid));
    ok(visible, 'rdv retrouve dans la liste (pas de perte silencieuse)', visible ? 'visible' : 'PERDU');
    await call(`DELETE /rdv/${rid} (nettoyage)`, `/rdv/${rid}`, { method: 'DELETE' });
  } }
{ const r = await call('POST /rdv (corps vide)', '/rdv', { method: 'POST', body: {} });
  console.log(`      rdv corps vide -> ${r.status} ${r.text.slice(0, 120)}`); }

say('B. CONSULTATIONS (regression P8 : champ notes)');
{ const pl = await call('GET /patients?per_page=1', '/patients?per_page=1');
  const patient = listOf(pl)[0];
  const body = { patient_id: patient?.id, personnel_id: 24, date: '2026-10-04 09:00:00',
    diagnostic: MARK + ' diagnostic', notes: MARK + ' NOTE IMPORTANTE', statut: 'termine', montant: 22000 };
  const r = await call('POST /consultations (avec notes)', '/consultations', { method: 'POST', body });
  ok(r.status === 200 || r.status === 201, 'consultation creee', 'statut ' + r.status + ' ' + r.text.slice(0, 150));
  const c = r.json?.data ?? r.json;
  const cid = c?.id;
  console.log(`      consultation id=${cid} montant=${c?.montant}`);
  if (cid) {
    const re = await call('GET /consultations/' + cid + ' (relecture)', '/consultations/' + cid);
    const hasNotes = re.text.includes('NOTE IMPORTANTE');
    ok(hasNotes, 'champ notes conserve', hasNotes ? 'present' : 'PERDU -> ' + re.text.slice(0, 200));
    await call(`DELETE /consultations/${cid} (nettoyage)`, `/consultations/${cid}`, { method: 'DELETE' });
  } }
{ const r = await call('POST /consultations (montant aberrant 1e12)', '/consultations', { method: 'POST',
    body: { patient_id: 127, personnel_id: 24, date: '2026-10-04 10:00:00', montant: 1e12 } });
  console.log(`      montant 1e12 -> ${r.status} ${r.text.slice(0, 130)}`); }
say('C. FACTURATION');
for (const p of ['/invoices', '/payments', '/care-sessions', '/billing/catalog']) {
  const { status } = await call(`GET ${p}`, p); ok(status === 200, `acces ${p}`, 'statut ' + status); }
{ const r = await call('GET /invoices?per_page=5', '/invoices?per_page=5');
  console.log(`      factures: ${listOf(r).length} ${r.text.slice(0, 100)}`); }
{ const r = await call('GET /payments?per_page=5', '/payments?per_page=5');
  console.log(`      paiements: ${listOf(r).length} ${r.text.slice(0, 100)}`); }
{ const r = await call('GET /invoices/999999', '/invoices/999999');
  ok(r.status === 404, 'facture inexistante -> 404', 'statut ' + r.status); }

say('D. PHARMACIE / MATERIEL / REGISTRES');
for (const p of ['/medicines', '/medicines/categories', '/medicines/movements', '/medicines/statistiques',
  '/pharmacies', '/pharmacies/pharmaciens', '/materiel', '/materiel/categories',
  '/registre-pf', '/registre-pf/export', '/registre-cpn-echo', '/traitements', '/traitements/statistiques',
  '/analyses-registre', '/analyses-registre/statistiques']) {
  const { status } = await call(`GET ${p}`, p);
  ok(status === 200 || status === 403, `acces ${p}`, 'statut ' + status + (status === 403 ? ' (module non inclus)' : ''));
}

say('E. DASHBOARD / STATISTIQUES');
for (const p of ['/dashboard/stats', '/dashboard/monthly-stats', '/stats/overview', '/stats/revenus', '/stats/rdv']) {
  const { status } = await call(`GET ${p}`, p); ok(status === 200, `acces ${p}`, 'statut ' + status); }
{ const r = await call('GET /dashboard/stats', '/dashboard/stats');
  const d = r.json?.data ?? {};
  const nums = Object.entries(d).filter(([, v]) => typeof v === 'number');
  console.log(`      totaux: ${JSON.stringify(nums.slice(0, 12))}`);
  if (d.total_patients !== undefined) {
    const etabTot = (await call('GET /patients?per_page=1', '/patients?per_page=1')).json?.data?.pagination?.total;
    ok(d.total_patients === etabTot, 'total_patients du dashboard = patients de l etab',
       `dashboard=${d.total_patients}, liste=${etabTot}`); } }

say('F. AUTRES MODULES');
for (const p of ['/notifications', '/search?q=QA', '/search/global?q=QA', '/waiting-queues', '/departments',
  '/insurances', '/medical-documents', '/doctors', '/staff', '/inventory', '/inventory/low-stock',
  '/utilisateurs/liste', '/services', '/prescriptions', '/laboratory-tests', '/diagnoses', '/vaccinations',
  '/vital-signs', '/appointments', '/patient-insurances', '/subscription/current']) {
  const { status } = await call(`GET ${p}`, p);
  ok(status === 200 || status === 403, `acces ${p}`, 'statut ' + status); }

console.log(`\n=== RESUME 03 : ${R.pass.length} OK / ${R.fail.length} echecs / ${R.warn.length} avert ===`);
R.fail.forEach((f) => console.log('  ECHEC - ' + f.label + ' :: ' + f.note));
R.warn.forEach((f) => console.log('  AVERT - ' + f.label + ' :: ' + f.note));
{ const r = await call('POST /consultations (date 2099)', '/consultations', { method: 'POST',
    body: { patient_id: 127, personnel_id: 24, date: '2099-01-01 10:00:00' } });
  console.log(`      date 2099 -> ${r.status} ${r.text.slice(0, 130)}`);
  const d = listOf(r)[0];
  if (d?.id) await call(`DELETE /consultations/${d.id} (nettoyage)`, `/consultations/${d.id}`, { method: 'DELETE' }); }