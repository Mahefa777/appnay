// 03b - RDV et consultations avec les noms de champs exacts (schemas lus en base)
import { say, call, ok, warn, listOf, R, H, ETAB_QA, MARK, php } from './lib.mjs';

const pl0 = await call('GET /patients?per_page=1', '/patients?per_page=1');
const patient = listOf(pl0)[0];
const MED = 24; // personnel medecin QA (etablissement 9)
console.log(`patient de test: id=${patient?.id} ${patient?.nom} ${patient?.prenom}`);

say('A. RENDEZ-VOUS - schema : id_patient, id_utilisateur, date_rdv, heure_rdv, motif, statut');
const rdvBody = { id_patient: patient?.id, id_utilisateur: MED, date_rdv: '2026-12-01',
  heure_rdv: '09:00:00', motif: MARK + ' motif', statut: 'confirme', notes: MARK + ' note rdv' };
{ const r = await call('POST /rdv (creation conforme)', '/rdv', { method: 'POST', body: rdvBody });
  ok(r.status === 200 || r.status === 201, 'creation rdv valide', 'statut ' + r.status + ' ' + r.text.slice(0, 150));
  const created = r.json?.data?.rdv ?? r.json?.rdv ?? (Array.isArray(r.json?.data) ? r.json.data[0] : r.json?.data);
  const rid = created?.id ?? r.json?.data?.id;
  console.log(`      rdv id=${rid} etablissement_id=${created?.etablissement_id ?? r.json?.data?.etablissement_id}`);
  if (rid) {
    ok(String(created?.etablissement_id ?? r.json?.data?.etablissement_id) === String(ETAB_QA),
      'rdv rattache a l etablissement (P4)', 'etab=' + (created?.etablissement_id ?? r.json?.data?.etablissement_id));
    const re = await call('GET /rdv (liste)', '/rdv');
    const inList = (re.json?.data?.data ?? []).some((x) => String(x.id) === String(rid));
    ok(inList, 'rdv visible dans la liste (pas de perte silencieuse)', inList ? 'visible' : 'PERDU');
    const det = await call('GET /rdv/' + rid, '/rdv/' + rid);
    ok(JSON.stringify(det.json).includes(MARK + ' note rdv'), 'notes du rdv conservees', det.text.slice(0, 130));
    const conf = await call('PUT /rdv/' + rid + '/cancel', '/rdv/' + rid + '/cancel', { method: 'PUT', body: {} });
    console.log(`      annulation -> ${conf.status} ${conf.text.slice(0, 100)}`);
    await call(`DELETE /rdv/${rid} (nettoyage)`, `/rdv/${rid}`, { method: 'DELETE' });
  } }
{ const r = await call('POST /rdv :: date passee', '/rdv', { method: 'POST', body: { ...rdvBody, date_rdv: '2020-01-01' } });
  ok(r.status === 422, 'date de rendez-vous passee refusee', 'statut ' + r.status); }
{ const r = await call('POST /rdv :: heure invalide 25:99', '/rdv', { method: 'POST', body: { ...rdvBody, heure_rdv: '25:99:00' } });
  ok(r.status === 422, 'heure invalide refusee', 'statut ' + r.status); }
{ const r = await call('POST /rdv :: statut invalide', '/rdv', { method: 'POST', body: { ...rdvBody, statut: 'zzz' } });
  ok(r.status === 422, 'statut invalide refuse', 'statut ' + r.status); }
say('B. CONSULTATIONS - schema : consultation_date, consultation_time, nom, prenom, age, sexe, reason');
const consBody = { consultation_date: '2026-10-04', consultation_time: '09:00',
  patient_id: patient?.id, nom: patient?.nom, prenom: patient?.prenom, age: patient?.age ?? 30,
  sexe: patient?.sexe ?? 'M', reason: MARK + ' raison', diagnostic: MARK + ' diagnostic',
  notes: MARK + ' NOTE IMPORTANTE', statut: 'consultation_generale', montant: 22000, statut_paiement: 'non_paye' };
{ const r = await call('POST /consultations (avec notes)', '/consultations', { method: 'POST', body: consBody });
  ok(r.status === 200 || r.status === 201, 'consultation creee', 'statut ' + r.status + ' ' + r.text.slice(0, 160));
  const c = r.json?.data ?? r.json;
  const cid = c?.id ?? r.json?.consultation?.id;
  console.log(`      consultation id=${cid} montant=${c?.montant} etab=${c?.etablissement_id}`);
  if (cid) {
    const re = await call('GET /consultations/' + cid + ' (relecture)', '/consultations/' + cid);
    const hasNotes = re.text.includes('NOTE IMPORTANTE');
    ok(hasNotes, 'REGULARITE champ notes conserve (regression P8)', hasNotes ? 'present' : 'PERDU');
    if (!hasNotes) ok(false, 'donnee medicale perdue : notes acceptees puis ecrasees',
      'la table consultations ne possede aucune colonne notes');
    const up = await call('PUT /consultations/' + cid, '/consultations/' + cid,
      { method: 'PUT', body: { ...consBody, montant: 33000, statut_paiement: 'paye' } });
    console.log(`      modification (montant 33000, paye) -> ${up.status} ${up.text.slice(0, 120)}`);
    const re2 = await call('GET /consultations/' + cid + ' (montant persiste ?)', '/consultations/' + cid);
    ok(re2.text.includes('33000'), 'montant modifie et persiste', re2.text.slice(0, 120));
    await call(`DELETE /consultations/${cid} (nettoyage)`, `/consultations/${cid}`, { method: 'DELETE' });
  } }
{ const r = await call('POST /consultations :: heure 25:99', '/consultations', { method: 'POST', body: { ...consBody, consultation_time: '25:99' } });
  ok(r.status === 422, 'heure invalide refusee', 'statut ' + r.status); }
{ const r = await call('POST /consultations :: heure 99:99', '/consultations', { method: 'POST', body: { ...consBody, consultation_time: '99:99' } });
  ok(r.status === 422, 'heure 99:99 refusee', 'statut ' + r.status); }
{ const r = await call('POST /consultations :: date impossible', '/consultations', { method: 'POST', body: { ...consBody, consultation_date: '2026-02-31' } });
  console.log(`      date 2026-02-31 -> ${r.status} ${r.text.slice(0, 110)}`); }
{ const r = await call('POST /consultations :: montant 1e15', '/consultations', { method: 'POST', body: { ...consBody, montant: 1e15 } });
  ok(r.status === 422, 'montant aberrant refuse (P12)', 'statut ' + r.status + ' ' + r.text.slice(0, 90)); }
{ const r = await call('POST /consultations :: montant negatif', '/consultations', { method: 'POST', body: { ...consBody, montant: -500 } });
  ok(r.status === 422, 'montant negatif refuse', 'statut ' + r.status); }
{ const r = await call('POST /consultations :: date 2099', '/consultations', { method: 'POST', body: { ...consBody, consultation_date: '2099-01-01' } });
  console.log(`      date 2099 -> ${r.status} (acceptee sans avertissement)`);
  const c2 = r.json?.data ?? r.json;
  if (c2?.id) await call(`DELETE /consultations/${c2.id} (nettoyage)`, `/consultations/${c2.id}`, { method: 'DELETE' }); }

console.log(`\n=== RESUME 03b : ${R.pass.length} OK / ${R.fail.length} echecs / ${R.warn.length} avert ===`);
R.fail.forEach((f) => console.log('  ECHEC - ' + f.label + ' :: ' + f.note));
{ const r = await call('POST /rdv :: patient inexistant', '/rdv', { method: 'POST', body: { ...rdvBody, id_patient: 999999 } });
  ok(r.status === 422, 'patient inexistant refuse', 'statut ' + r.status); }