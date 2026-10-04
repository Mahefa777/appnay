/** QA T04b — Consultations : verification ciblee des anomalies detectees */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
const pl = await req('GET', '/patients?per_page=1', H);
const patient = pl.json?.data?.patients?.[0];
const today = new Date().toISOString().slice(0, 10);
const base = (o = {}) => ({ patient_id: patient.id, consultation_date: today, consultation_time: '10:00', reason: 'Motif QA', nom: patient.nom, prenom: patient.prenom, age: patient.age ?? 30, sexe: patient.sexe ?? 'M', ...o });

// 1. Ordre des routes : by-date capture par /{id}
log('--- Ordre des routes /consultations ---');
for (const u of ['/consultations/by-date', '/consultations/by-date?date=2026-10-02', '/consultations/statistiques', '/consultations/999999']) {
  const r = await req('GET', u, H);
  log(`  ${String(r.status).padEnd(4)} ${u}`);
}
{
  const r = await req('GET', '/consultations/by-date', H);
  const captured = r.status === 404 && /by-date/.test(r.text);
  (captured ? fail : pass)('D01', '/consultations/by-date accessible', captured
    ? `BOGUE CONFIRME : la requete est interpretee comme /consultations/{id} avec id="by-date" -> ${truncate(r.text, 90)}`
    : `status=${r.status}`);
}

// 2. Modification : champs reels
log('--- Modification avec les bons noms de champs ---');
let consId = null;
{
  const r = await req('POST', '/consultations', { ...H, body: base({ notes: 'Note initiale QA' }) });
  consId = r.json?.data?.consultation?.id ?? r.json?.data?.id;
  log('  consultation creee id=' + consId);
}
if (consId) {
  {
    const r = await req('PUT', `/consultations/${consId}`, { ...H, body: { reason: 'Motif MODIFIE QA' } });
    const v = await req('GET', `/consultations/${consId}`, H);
    const c = v.json?.data?.consultation ?? v.json?.data;
    (String(c?.reason).includes('MODIFIE') ? pass : fail)('D02', 'PUT reason persiste', `reason=${c?.reason} (PUT=${r.status})`);
  }
  {
    const r = await req('PUT', `/consultations/${consId}`, { ...H, body: { notes: 'Note MODIFIEE', diagnostic: 'Diag QA', montant: 75000, statut_paiement: 'pending' } });
    const v = await req('GET', `/consultations/${consId}`, H);
    const c = v.json?.data?.consultation ?? v.json?.data;
    (String(c?.notes).includes('MODIFIEE') ? pass : fail)('D03', 'PUT notes persiste', `notes=${c?.notes}`);
    (String(c?.montant) === '75000' ? pass : fail)('D04', 'PUT montant persiste', `montant=${c?.montant} (attendu 75000)`);
    (c?.statut_paiement === 'pending' ? pass : fail)('D05', 'PUT statut_paiement persiste', `statut_paiement=${c?.statut_paiement}`);
  }
  {
    // Verification qu'un nom de champ NON autorise est ignore (et non casse)
    const r = await req('PUT', `/consultations/${consId}`, { ...H, body: { motif: 'CHAMP INCONNU', patient_id: 999999, date: '1999-01-01' } });
    const v = await req('GET', `/consultations/${consId}`, H);
    const c = v.json?.data?.consultation ?? v.json?.data;
    (String(c?.patient_id) === String(patient.id) ? pass : fail)('D06', 'Champ inconnu + patient_id invalide : donnees intactes', `patient_id=${c?.patient_id} date=${c?.date} (PUT=${r.status})`);
  }

  // 3. Statistiques : par_statut vide
  {
    const r = await req('GET', '/consultations/statistiques', H);
    const ps = r.json?.data?.par_statut;
    const emptyKey = ps && Object.keys(ps).some((k) => k === '' || k === null);
    (emptyKey ? fail : pass)('D07', 'Statistiques par_statut : toutes les cles sont des statuts connus',
      `par_statut=${JSON.stringify(ps)} — cle VIDE = statut non renseigne en base`);
  }
}

// 4. Date future acceptee
{
  const r = await req('POST', '/consultations', { ...H, body: base({ consultation_date: '2099-01-01', reason: 'Date future QA' }) });
  if ([200, 201].includes(r.status)) {
    const id = r.json?.data?.consultation?.id ?? r.json?.data?.id;
    warn('D08', 'Consultation datee dans le futur (2099) acceptee', `status=${r.status} id=${id} —aucune regle sur les dates futures`);
    if (id) await req('DELETE', `/consultations/${id}`, H);
  } else pass('D08', 'Date future refusee', `status=${r.status}`);
}

// 5. Nettoyage
if (consId) {
  const r = await req('DELETE', `/consultations/${consId}`, H);
  log(`  nettoyage consultation ${consId}: ${r.status}`);
}
save();