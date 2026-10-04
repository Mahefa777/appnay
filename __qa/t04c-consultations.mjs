/** QA T04c — Verification ciblee : mapping reason/motif/notes dans consultations */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
const pl = await req('GET', '/patients?per_page=1', H);
const patient = pl.json?.data?.patients?.[0];
const today = new Date().toISOString().slice(0, 10);
const base = (o = {}) => ({ patient_id: patient.id, consultation_date: today, consultation_time: '11:00', reason: 'Motif Initial QA', nom: patient.nom, prenom: patient.prenom, age: patient.age ?? 30, sexe: patient.sexe ?? 'M', ...o });

const r = await req('POST', '/consultations', { ...H, body: base({ notes: 'NOTE INITIALE', montant: 50000, statut_paiement: 'paye', statut: 'consultation_generale' }) });
const id = r.json?.data?.consultation?.id ?? r.json?.data?.id;
log('Consultation creee id=' + id);
const g = async () => { const v = await req('GET', `/consultations/${id}`, H); return v.json?.data?.consultation ?? v.json?.data; };
let c = await g();
log('  APRES CREATION : motif=' + JSON.stringify(c?.motif) + ' reason=' + JSON.stringify(c?.reason) + ' notes=' + JSON.stringify(c?.notes) + ' montant=' + c?.montant + ' statut_paiement=' + c?.statut_paiement);

(c?.motif === 'Motif Initial QA' ? pass : fail)('E01', 'CREATION : reason enregistre dans la colonne motif', `motif=${JSON.stringify(c?.motif)}`);
(c?.notes === 'NOTE INITIALE' ? pass : warn)('E02', 'CREATION : notes enregistre', `notes=${JSON.stringify(c?.notes)} — valeur PERDUE (aucune colonne notes dans la table)`);
(String(c?.montant) === '50000.00' ? pass : fail)('E03', 'CREATION : montant 50000 enregistre', `montant=${c?.montant}`);
(c?.statut_paiement === 'paye' ? pass : fail)('E04', 'CREATION : statut_paiement=paye enregistre', `statut_paiement=${c?.statut_paiement}`);

// Modification
await req('PUT', `/consultations/${id}`, { ...H, body: { reason: 'Motif MODIFIE QA', notes: 'NOTE MODIFIEE', montant: 75000 } });
c = await g();
log('  APRES PUT : motif=' + JSON.stringify(c?.motif) + ' notes=' + JSON.stringify(c?.notes) + ' montant=' + c?.montant);
(c?.motif === 'Motif MODIFIE QA' ? pass : fail)('E05', 'PUT : reason modifie bien motif', `motif=${JSON.stringify(c?.motif)}`);
(c?.notes === 'NOTE MODIFIEE' ? pass : warn)('E06', 'PUT : notes modifie', `notes=${JSON.stringify(c?.notes)} — valeur PERDUE`);
(String(c?.montant) === '75000.00' ? pass : fail)('E07', 'PUT : montant modifie', `montant=${c?.montant}`);

// Champ inexistant en base : le PUT renvoie-t-il une erreur ou ignore-t-il ?
{
  const r2 = await req('PUT', `/consultations/${id}`, { ...H, body: { notes: 'X', commentaire_inexistant: 'blabla' } });
  log(`  PUT champ inexistant -> ${r2.status} ${truncate(r2.text, 150)}`);
  (r2.status === 422 ? pass : warn)('E08', 'PUT champ non existant signale', `status=${r2.status} ${truncate(r2.json?.message || '', 100)}`);
}

// Suppression
const d = await req('DELETE', `/consultations/${id}`, H);
log('  DELETE -> ' + d.status);
save();