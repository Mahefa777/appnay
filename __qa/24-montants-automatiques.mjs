import { q, check, info, report, TS } from './helpers/api.mjs';

/**
 * Montants automatiques : le tarif catalogue doit être résolu, enregistré en
 * base et repris comme prestation facturable (session de soins / factures).
 *
 * - consultation  → acte au tarif CONS-GEN
 * - traitement    → acte au tarif SOIN-JOUR / SOIN-TRAIT (absent avant)
 * - analyse       → montant calculé sur les examens quand le champ est vide
 */
console.log('=== Montants automatiques (tarif catalogue) ===');

// La date d'analyse ne peut pas être dans le futur (règle before_or_equal:today)
const jour = new Date().toISOString().slice(0, 10);

// 1. Consultation
let r = await q('POST', '/consultations', {
  consultation_date: jour,
  consultation_time: '10:15',
  reason: 'Montant auto ' + TS,
  nom: 'QA', prenom: 'MontAuto' + TS, age: '40', sexe: 'M', telephone: '0340000000',
  type_consultation: 'consultation_generale',
});
const consultationId = r.data?.data?.id;
check('MA-01', 'Consultation créée', [200, 201].includes(r.status) && !!consultationId, `status=${r.status} id=${consultationId}`);

if (consultationId) {
  const items = await q('GET', `/billing-items?source_type=App%5CModels%5CConsultation&source_id=${consultationId}`);
  const lignes = items.data?.data?.data || items.data?.data || [];
  const acte = lignes.find((l) => Number(l.source_id) === consultationId);
  check('MA-02', 'Consultation : acte facturé au tarif du catalogue', Number(acte?.total_amount) > 0,
    `total=${acte?.total_amount} PU=${acte?.unit_price} service=${acte?.service_id}`);
  info('MA-03', 'Nettoyage consultation', `suppression=${(await q('DELETE', `/consultations/${consultationId}`)).status}`);
}

// 2. Dossier de traitement
r = await q('POST', '/traitements', {
  nom: 'QA', prenom: 'MontTrait' + TS, sexe: 'M', age: '40', telephone: '0340000000',
  statut: 'traitement_continue',
  traitements: [{ medicament: 'Paracetamol 500', date: jour }],
});
const dossierId = r.data?.data?.id;
check('MA-04', 'Dossier de traitement créé', [200, 201].includes(r.status) && !!dossierId, `status=${r.status} id=${dossierId}`);

if (dossierId) {
  const items = await q('GET', '/billing-items');
  const lignes = items.data?.data?.data || items.data?.data || [];
  const acte = lignes.find((l) => Number(l.source_id) === dossierId && String(l.source_type || '').includes('TraitementPatient'));
  check('MA-05', 'Traitement : journée de soins facturée (montant inséré)', !!acte && Number(acte.total_amount) > 0,
    acte ? `total=${acte.total_amount} libellé=${acte.label}` : 'aucun acte pour le dossier');
  info('MA-06', 'Nettoyage traitement', `suppression=${(await q('DELETE', `/traitements/${dossierId}`)).status}`);
}

// 3. Analyse sans montant saisi → montant automatique
r = await q('POST', '/analyses-registre', {
  nom: 'QA', prenom: 'MontAna' + TS, age: '40', sexe: 'M', telephone: '0340000000',
  date_analyse: jour, type_analyse: 'HEMATOLOGIE',
  // Montant volontairement absent : le backend doit le calculer
  examens: [{ nom_examen: 'NFS', resultat: 'Normal' }, { nom_examen: 'Glycémie', resultat: '1,1' }],
});
const analyseId = r.data?.data?.id;
check('MA-07', 'Analyse créée sans montant saisi', [200, 201].includes(r.status) && !!analyseId,
  `status=${r.status} id=${analyseId} montant=${r.data?.data?.montant}`);

if (analyseId) {
  check('MA-08', 'Montant automatique calculé à partir des examens', Number(r.data?.data?.montant) > 0,
    `montant=${r.data?.data?.montant} (attendu NFS + Glycémie)`);

  const items = await q('GET', '/billing-items');
  const lignes = items.data?.data?.data || items.data?.data || [];
  const actesExamens = lignes.filter((l) => String(l.source_type || '').includes('AnalyseRegistreExamen')
    && Number(l.source_id) > 0);
  check('MA-09', 'Examens : prestations facturées au tarif', actesExamens.length > 0
    && actesExamens.every((l) => Number(l.total_amount) > 0),
    actesExamens.slice(-2).map((l) => `${l.label} -> ${l.total_amount}`).join(' | '));

  info('MA-10', 'Nettoyage analyse', `suppression=${(await q('DELETE', `/analyses-registre/${analyseId}`)).status}`);
}

// 4. Montant saisi manuellement : il doit être conservé tel quel
r = await q('POST', '/analyses-registre', {
  nom: 'QA', prenom: 'MontMan' + TS, age: '40', sexe: 'M', telephone: '0340000000',
  date_analyse: jour, montant: 12345,
  examens: [{ nom_examen: 'NFS', resultat: 'Normal' }],
});
check('MA-11', 'Montant manuel prioritaire sur le tarif', Number(r.data?.data?.montant) === 12345,
  `montant=${r.data?.data?.montant}`);
if (r.data?.data?.id) info('MA-12', 'Nettoyage analyse manuelle', `suppression=${(await q('DELETE', `/analyses-registre/${r.data.data.id}`)).status}`);

report('Montants automatiques');