import { q, check, info, report, TS } from './helpers/api.mjs';

/**
 * Chaîne complète des montants automatiques :
 * tarif catalogue → prestation facturable → montant consultation → session de
 * soins → facture → tableau de bord / dashboard financier / mouvements.
 */
console.log('=== Montants automatiques : insertion + reprise par les écrans ===');

const jour = new Date().toISOString().slice(0, 10);
const numerique = (v) => Number.parseFloat(v) || 0;

// ── 1. Jeu de données : consultation + analyse + traitement ────────────────────
let r = await q('POST', '/consultations', {
  consultation_date: jour, consultation_time: '09:00', reason: 'Montant complet ' + TS,
  nom: 'QA', prenom: 'Complet' + TS, age: '40', sexe: 'M', telephone: '0340000000',
  type_consultation: 'consultation_generale',
});
const consultationId = r.data?.data?.id;
const patientId = r.data?.data?.patient_id;
check('MC-01', 'Consultation créée', !!consultationId, `id=${consultationId} montant=${r.data?.data?.montant}`);

r = await q('POST', '/analyses-registre', {
  nom: 'QA', prenom: 'Complet' + TS, age: '40', sexe: 'M', telephone: '0340000000',
  date_analyse: jour, type_analyse: 'HEMATOLOGIE',
  examens: [{ nom_examen: 'NFS', resultat: 'Normal' }],
});
const analyseId = r.data?.data?.id;
const montantAnalyse = numerique(r.data?.data?.montant);
check('MC-02', 'Analyse : montant automatique', montantAnalyse > 0, `montant=${montantAnalyse} id=${analyseId}`);

r = await q('POST', '/traitements', {
  nom: 'QA', prenom: 'Complet' + TS, sexe: 'M', age: '40', telephone: '0340000000',
  statut: 'traitement_continue',
  traitements: [{ medicament: 'Paracetamol 500', date: jour }],
});
const dossierId = r.data?.data?.id;
check('MC-03', 'Dossier de traitement créé', !!dossierId, `id=${dossierId}`);

// ── 2. Le montant automatique est bien en base ────────────────────────────────
r = await q('GET', `/consultations/${consultationId}`);
const montantConsultation = numerique(r.data?.data?.montant);
check('MC-04', 'Consultation : montant automatique en base', montantConsultation > 0,
  `consultations.montant=${montantConsultation}`);

// ── 3. Session de soins et prestations facturables ────────────────────────────
r = await q('GET', `/care-sessions/patient/${patientId}/active`);
const sessionId = r.data?.data?.id;
check('MC-05', 'Session de soins ouverte', !!sessionId, `session=${sessionId} patient=${patientId}`);

r = await q('GET', `/care-sessions/${sessionId}/billable-items`);
const acts = r.data?.data || [];
const totalActes = acts.reduce((s, a) => s + numerique(a.total_amount), 0);
check('MC-06', 'Prestations facturables de la session', acts.length >= 2 && totalActes > 0,
  `${acts.length} prestation(s), total=${totalActes} :: ${acts.map((a) => `${a.label}=${a.total_amount}`).join(' | ')}`);

// ── 4. Tableau de bord : les montants automatiques remontent ──────────────────
r = await q('GET', '/dashboard/stats');
const stats = r.data?.data || {};
check('MC-07', 'Dashboard : clé montant_a_facturer présente', stats.montant_a_facturer !== undefined,
  `montant_a_facturer=${stats.montant_a_facturer} prestations=${stats.prestations_a_facturer}`);
check('MC-08', 'Dashboard : le montant à facturer inclut nos prestations', numerique(stats.montant_a_facturer) >= totalActes,
  `à_facturer=${stats.montant_a_facturer} vs prestations=${totalActes}`);
check('MC-09', 'Dashboard : montants facture / encaisse présents',
  stats.montant_facture !== undefined && stats.montant_encaisse !== undefined,
  `facture=${stats.montant_facture} encaisse=${stats.montant_encaisse}`);

r = await q('GET', '/dashboard/monthly-stats');
const moisCourant = (Array.isArray(r.data?.data) ? r.data.data : []).find((m) => m.month === jour.slice(0, 7));
const revenuAvant = numerique(moisCourant?.revenue);
check('MC-10', 'Dashboard mensuel : une consultation impayée n’est pas comptée en recette',
  revenuAvant === 0,
  `revenue=${revenuAvant} avant paiement (mois=${moisCourant?.month})`);

// La recette n'entre au tableau de bord qu'une fois la consultation payée : on
// vérifie que le montant automatique suit bien le statut de paiement.
r = await q('PUT', `/consultations/${consultationId}`, {
  nom: 'QA', prenom: 'Complet' + TS, age: '40', sexe: 'M', telephone: '0340000000',
  consultation_date: jour, consultation_time: '09:00',
  type_consultation: 'consultation_generale', statut_paiement: 'paye',
});
const statutApres = r.data?.data?.statut_paiement;
r = await q('GET', '/dashboard/monthly-stats');
const moisApres = (Array.isArray(r.data?.data) ? r.data.data : []).find((m) => m.month === jour.slice(0, 7));
check('MC-11', 'Dashboard mensuel : recette alimentée par le montant automatique',
  statutApres === 'paye' && numerique(moisApres?.revenue) >= montantConsultation,
  `statut=${statutApres} revenue=${moisApres?.revenue} (montant=${montantConsultation})`);

// ── 5. Statistiques par module ────────────────────────────────────────────────
r = await q('GET', '/consultations/statistiques');
check('MC-12', 'Statistiques consultations : montant total', numerique(r.data?.data?.montant_total) >= montantConsultation,
  `montant_total=${r.data?.data?.montant_total}`);

r = await q('GET', '/analyses-registre/statistiques');
check('MC-13', 'Statistiques analyses : montant total', numerique(r.data?.data?.montant_total) >= montantAnalyse,
  `montant_total=${r.data?.data?.montant_total}`);

// ── 6. Facturation : la facture reprend les montants automatiques ─────────────
r = await q('POST', `/care-sessions/${sessionId}/generate-invoice`);
const facture = r.data?.data;
const totalFacture = numerique(facture?.total_amount);
check('MC-14', 'Facture générée depuis la session', [200, 201].includes(r.status) && !!facture?.id,
  `status=${r.status} id=${facture?.id} total=${facture?.total_amount}`);
check('MC-15', 'Facture = somme des prestations automatiques', Math.abs(totalFacture - totalActes) < 0.01,
  `facture=${totalFacture} vs prestations=${totalActes}`);

// Mouvements : la facture et le montant de consultation doivent y figurer
r = await q('GET', '/admin/transactions/combined-stats');
const combi = r.data?.data || {};
check('MC-16', 'Mouvements : facture et montants automatiques repris',
  numerique(combi.total_invoice_amount) >= totalFacture && numerique(combi.consultations?.impaye) >= montantConsultation,
  `factures=${combi.total_invoice_amount} (dont en attente=${combi.pending_amount}) `
  + `| consultations impayées=${combi.consultations?.impaye} | recettes=${combi.total_revenue}`);

r = await q('GET', '/invoices');
const factures = r.data?.data?.data || [];
check('MC-17', 'Liste des factures : montant repris', factures.some((f) => Math.abs(numerique(f.total_amount) - totalFacture) < 0.01),
  `${factures.length} facture(s)`);

// ── Nettoyage ────────────────────────────────────────────────────────────────
if (facture?.id) {
  info('MC-18', 'Nettoyage facture', `annulation=${(await q('POST', `/invoices/${facture.id}/cancel`, { reason: 'Test QA' })).status}`);
}
if (consultationId) await q('DELETE', `/consultations/${consultationId}`);
if (analyseId) await q('DELETE', `/analyses-registre/${analyseId}`);
if (dossierId) await q('DELETE', `/traitements/${dossierId}`);

report('Montants automatiques : bout en bout');