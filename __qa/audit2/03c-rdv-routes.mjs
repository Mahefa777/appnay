// 03c - RDV (statuts accentues) + route export registre-pf (404 suspecte)
import { say, call, ok, warn, listOf, R, H, ETAB_QA, MARK } from './lib.mjs';

const pl0 = await call('GET /patients?per_page=1', '/patients?per_page=1');
const patient = listOf(pl0)[0];
const MED = 24;

say('A. RENDEZ-VOUS avec les statuts reellement definis (planifie/confirme/annule/effectue)');
const base = { id_patient: patient?.id, id_utilisateur: MED, date_rdv: '2026-12-01',
  heure_rdv: '09:00:00', motif: MARK + ' motif', notes: MARK + ' note rdv' };
{ const r = await call('POST /rdv :: statut "confirme" (non accentue)', '/rdv', { method: 'POST', body: { ...base, statut: 'confirme' } });
  console.log(`      statut ASCII -> ${r.status} ${r.text.slice(0, 130)}`); }
{ const r = await call('POST /rdv :: statut "confirmé" (accentue)', '/rdv', { method: 'POST', body: { ...base, statut: 'confirmé' } });
  ok(r.status === 200 || r.status === 201, 'creation rdv avec statut accentue', 'statut ' + r.status);
  const created = r.json?.data?.rdv ?? r.json?.rdv ?? (Array.isArray(r.json?.data) ? r.json.data[0] : r.json?.data);
  const rid = created?.id ?? r.json?.data?.id;
  console.log(`      rdv id=${rid} etab=${created?.etablissement_id} statut=${created?.statut}`);
  if (rid) {
    ok(String(created?.etablissement_id) === String(ETAB_QA), 'REGRESSION P4 : rdv rattache a l etablissement',
       'etablissement_id=' + created?.etablissement_id);
    const re = await call('GET /rdv (liste)', '/rdv');
    const rows = re.json?.data?.data ?? [];
    ok(rows.some((x) => String(x.id) === String(rid)), 'rdv visible dans la liste (pas de perte silencieuse)',
       rows.length + ' ligne(s)');
    const det = await call('GET /rdv/' + rid, '/rdv/' + rid);
    ok(det.text.includes(MARK + ' note rdv'), 'notes du rdv conservees', det.text.slice(0, 120));
    const conf = await call('PUT /rdv/' + rid + '/confirm', '/rdv/' + rid + '/confirm', { method: 'PUT', body: {} });
    console.log(`      transition confirmer -> ${conf.status} ${conf.text.slice(0, 90)}`);
    const cxl = await call('PUT /rdv/' + rid + '/cancel', '/rdv/' + rid + '/cancel', { method: 'PUT', body: {} });
    console.log(`      transition annuler -> ${cxl.status} ${cxl.text.slice(0, 90)}`);
    await call(`DELETE /rdv/${rid} (nettoyage)`, `/rdv/${rid}`, { method: 'DELETE' });
  } }

say('B. ROUTES STATIQUEES DECLAREES APRES LES ROUTES PARAMETREES');
for (const p of ['/registre-pf/export', '/registre-pf/alertes', '/registre-pf/statistiques',
  '/consultations/by-date', '/consultations/statistiques', '/medicines/stock-alerts',
  '/medicines/categories', '/medicines/statistiques', '/pharmacies/pharmaciens',
  '/inventory/low-stock', '/inventory/out-of-stock']) {
  const { status, text } = await call(`GET ${p}`, p);
  ok(status === 200, `route statique ${p}`, 'statut ' + status + ' ' + (status === 404 ? text.slice(0, 80) : ''));
}

console.log(`\n=== RESUME 03c : ${R.pass.length} OK / ${R.fail.length} echecs ===`);
R.fail.forEach((f) => console.log('  ECHEC - ' + f.label + ' :: ' + f.note));