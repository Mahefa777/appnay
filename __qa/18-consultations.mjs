import { q, check, info, report, count, TS } from './helpers/api.mjs';

console.log('=== Consultations (payload conforme au modèle) ===');
let r;

r = await q('GET', '/consultations');
check('C1', 'GET /consultations', r.status === 200, `status=${r.status} total=${count(r)}`);

r = await q('GET', '/consultations/statistiques');
check('C2', 'GET /consultations/statistiques (route déclarée)', r.status === 200,
  `status=${r.status}`, `Route api.php:41 -> ConsultationController::statistiques qui N'EXISTE PAS dans le contrôleur → 500`);

const payload = {
  consultation_date: '2026-09-30',
  consultation_time: '10:15',
  reason: 'Controle de routine QA',
  nom: 'Rakoto', prenom: 'QAC' + TS, age: 35, sexe: 'M',
  telephone: '0348800000', adresse: 'Tana', poids: 70, taille: 175,
  tension: '12/8', temperature: '37,2', spo2: 98, fc: 72,
  type_consultation: 'consultation_generale',
  diagnosis: 'Controle QA',
  statut: 'consultation_generale',
  consultation_fee: 25000,
  payment_status: 'non_paye',
};
r = await q('POST', '/consultations', payload);
const cid = r.data?.data?.id;
check('C3', 'POST /consultations valide', [200, 201].includes(r.status) && !!cid,
  `status=${r.status} id=${cid} session=${r.data?.session_id}`,
  JSON.stringify(r.data).slice(0, 250));

if (cid) {
  r = await q('GET', '/consultations/' + cid);
  check('C4', 'GET /consultations/{id}', r.status === 200,
    `status=${r.status} patient_id=${r.data?.data?.patient_id} tension=${r.data?.data?.tension} temp=${r.data?.data?.temperature}`);

  r = await q('GET', '/consultations?search=QAC' + TS);
  check('C5', 'GET /consultations?search=', r.status === 200, `status=${r.status} total=${count(r)}`);

  r = await q('PUT', '/consultations/' + cid, { diagnosis: 'Diagnostic modifie QA' });
  check('C6', 'PUT /consultations/{id}', r.status === 200, `status=${r.status} diagnostic=${r.data?.data?.diagnosis}`);

  r = await q('GET', '/consultations?date_from=2026-09-01&date_to=2026-09-30');
  check('C7', 'GET /consultations par plage de dates', r.status === 200, `status=${r.status} total=${count(r)}`);

  r = await q('DELETE', '/consultations/' + cid);
  check('C8', 'DELETE /consultations/{id}', [200, 204].includes(r.status), `status=${r.status}`);
  r = await q('GET', '/consultations/' + cid);
  check('C9', 'GET après suppression', r.status === 404, `status=${r.status}`);
}

// Cas limites
r = await q('POST', '/consultations', { ...payload, consultation_time: '25:99' });
check('C10', 'Heure invalide 25:99', r.status === 422, `status=${r.status}`);

r = await q('POST', '/consultations', { ...payload, age: 500 });
check('C11', 'Age=500', r.status === 422, `status=${r.status}`);

r = await q('POST', '/consultations', { ...payload, temperature: '50' });
check('C12', 'Temperature=50 (>45)', r.status === 422, `status=${r.status}`);

r = await q('POST', '/consultations', { ...payload, spo2: 150 });
check('C13', 'SpO2=150 (>100)', r.status === 422, `status=${r.status}`);

r = await q('POST', '/consultations', { ...payload, dpa: '2020-01-01', ddr: '2026-01-01' });
check('C14', 'DPA antérieure au DDR', r.status === 422, `status=${r.status}`);

r = await q('POST', '/consultations', { ...payload, statut: 'statut_inconnu' });
check('C15', 'Statut inconnu', r.status === 422, `status=${r.status}`);

// Normalisation des constantes « à la française »
r = await q('POST', '/consultations', { ...payload, tension: '12/8', temperature: '37,2', poids: '70,5' });
const cid2 = r.data?.data?.id;
check('C16', 'Constantes à la française (12/8, 37,2, 70,5)', [200, 201].includes(r.status),
  `status=${r.status} tension=${r.data?.data?.tension} temp=${r.data?.data?.temperature} poids=${r.data?.data?.poids}`);
if (cid2) { await q('DELETE', '/consultations/' + cid2); }

// montant négatif
r = await q('POST', '/consultations', { ...payload, consultation_fee: -5 });
check('C17', 'Montant négatif', r.status === 422, `status=${r.status}`);

report('Consultations');
