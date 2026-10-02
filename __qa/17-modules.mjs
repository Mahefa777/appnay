import { q, check, info, report, count, TS } from './helpers/api.mjs';

console.log('=== Modules métier (etab #9) ===');

// ── Consultations ──────────────────────────────────────────────────────
let r = await q('GET', '/consultations');
check('C1', 'GET /consultations', r.status === 200, `status=${r.status} total=${count(r)}`);
r = await q('GET', '/consultations/statistiques');
check('C2', 'GET /consultations/statistiques', r.status === 200, `status=${r.status} ${JSON.stringify(r.data).slice(0, 120)}`);

r = await q('POST', '/consultations', {
  nom: 'Rakoto', prenom: 'QAC' + TS, telephone: '0348800000', sexe: 'M', age: 35,
  motif: 'Consultation de controle QA', type_consultation: 'consultation_generale',
  date: '2026-09-30', heure: '10:00:00', diagnostic: 'Controle QA', statut: 'consultation_generale',
});
const cid = r.data?.data?.id;
check('C3', 'POST /consultations', [200, 201].includes(r.status) && !!cid, `status=${r.status} id=${cid} msg=${JSON.stringify(r.data).slice(0, 150)}`);

if (cid) {
  r = await q('GET', '/consultations/' + cid);
  check('C4', 'GET /consultations/{id}', r.status === 200, `status=${r.status}`);
  r = await q('GET', '/consultations?search=QAC' + TS);
  check('C5', 'GET /consultations?search=', r.status === 200, `status=${r.status} total=${count(r)}`);
  r = await q('PUT', '/consultations/' + cid, { diagnostic: 'Diagnostic modifie QA' });
  check('C6', 'PUT /consultations/{id}', r.status === 200, `status=${r.status} ${JSON.stringify(r.data).slice(0, 110)}`);
  r = await q('GET', '/consultations/patient/1');
  check('C7', 'GET /consultations/patient/{id}', r.status === 200, `status=${r.status} total=${count(r)}`);
  r = await q('DELETE', '/consultations/' + cid);
  check('C8', 'DELETE /consultations/{id}', [200, 204].includes(r.status), `status=${r.status}`);
}

r = await q('POST', '/consultations', { nom: '' });
check('C9', 'POST /consultations sans donnees', r.status === 422 || r.status === 400, `status=${r.status} ${JSON.stringify(r.data).slice(0, 140)}`);

// ── Registre PF ────────────────────────────────────────────────────────
r = await q('GET', '/registre-pf');
check('PF1', 'GET /registre-pf', r.status === 200, `status=${r.status} total=${count(r)}`);
r = await q('GET', '/registre-pf/statistiques');
check('PF2', 'GET /registre-pf/statistiques', r.status === 200, `status=${r.status} ${JSON.stringify(r.data).slice(0, 120)}`);
r = await q('GET', '/registre-pf/alertes');
check('PF3', 'GET /registre-pf/alertes', r.status === 200, `status=${r.status} ${JSON.stringify(r.data).slice(0, 120)}`);

// ── Analyses ───────────────────────────────────────────────────────────
r = await q('GET', '/analyses-registre');
check('A1', 'GET /analyses-registre', r.status === 200, `status=${r.status} total=${count(r)}`);
r = await q('GET', '/analyses-registre/statistiques');
check('A2', 'GET /analyses-registre/statistiques', r.status === 200, `status=${r.status} ${JSON.stringify(r.data).slice(0, 120)}`);
r = await q('POST', '/analyses-registre', { nom: 'Rakoto', prenom: 'QAL' + TS, age: 33, telephone: '0348900000', date_analyse: '2026-09-30' });
check('A3', 'POST /analyses-registre', [200, 201].includes(r.status), `status=${r.status} ${JSON.stringify(r.data).slice(0, 150)}`);
r = await q('POST', '/analyses-registre', { nom: '' });
check('A4', 'POST /analyses-registre invalide', r.status === 422 || r.status === 400, `status=${r.status}`);

// ── Traitements ────────────────────────────────────────────────────────
r = await q('GET', '/traitements');
check('T1', 'GET /traitements', r.status === 200, `status=${r.status} total=${count(r)}`);
r = await q('GET', '/traitements/statistiques');
check('T2', 'GET /traitements/statistiques', r.status === 200, `status=${r.status} ${JSON.stringify(r.data).slice(0, 120)}`);

report('Modules');
