/** QA T02 — Sécurité : authentification, autorisation, isolation multi-tenant */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
log(`Session: etabId=${s.etabId}`);

log('\n--- 1. Acces totalement anonyme (sans token, sans X-Etablissement-Id) ---');
const anonRead = [
  ['S01', 'GET /patients', '/patients'],
  ['S02', 'GET /consultations', '/consultations'],
  ['S03', 'GET /dashboard/stats', '/dashboard/stats'],
  ['S04', 'GET /medicines', '/medicines'],
  ['S05', 'GET /materiel', '/materiel'],
  ['S06', 'GET /traitements', '/traitements'],
  ['S07', 'GET /registre-pf', '/registre-pf'],
  ['S08', 'GET /registre-cpn-echo', '/registre-cpn-echo'],
  ['S09', 'GET /personnel (liste)', '/personnel'],
  ['S10', 'GET /rdv', '/rdv'],
  ['S11', 'GET /billing/catalog', '/billing/catalog'],
  ['S12', 'GET /invoices', '/invoices'],
  ['S13', 'GET /admin/parametres', '/admin/parametres'],
  ['S14', 'GET /waiting-queues', '/waiting-queues'],
  ['S15', 'GET /services (catalogue)', '/services'],
  ['S16', 'GET /stats/overview', '/stats/overview'],
  ['S17', 'GET /search/global', '/search/global'],
  ['S18', 'GET /medical-documents', '/medical-documents'],
];
for (const [id, label, path] of anonRead) {
  const r = await req('GET', path);
  const blocked = r.status === 401 || r.status === 403;
  (blocked ? pass : fail)(id, `ANONyme ${label}`,
    blocked ? `bloque (${r.status})` : `NON BLOQUE (${r.status}) donnees: ${truncate(r.text, 120)}`);
}

log('\n--- 2. Ecriture sans authentification (donnees fictives, etab QA) ---');
{
  const body = { nom: 'FANTOME', prenom: 'Anonyme', sexe: 'M', age: 30, telephone: '0000000000' };
  const r = await req('POST', '/patients', { body });
  if (r.status === 200 || r.status === 201) {
    const pid = r.json?.data?.patient?.id ?? r.json?.data?.id ?? r.json?.patient?.id;
    fail('S20', 'ANONyme POST /patients - creation sans token', `CREE ! id=${pid} (faille critique)`);
    console.log('ANON_PATIENT_ID=' + pid);
  } else if ([401, 403, 422].includes(r.status)) {
    pass('S20', 'ANONyme POST /patients - creation refusee', `status=${r.status}`);
  } else {
    fail('S20', 'ANONyme POST /patients - comportement inattendu', `status=${r.status} ${truncate(r.text, 150)}`);
  }
}
for (const [id, label, fn] of [
  ['S21', 'ANONyme POST /consultations', () => req('POST', '/consultations', { body: { patient_id: 1, motif: 'TEST ANONYME' } })],
  ['S22', 'ANONyme PUT /patients/{id}', () => req('PUT', '/patients/999999', { body: { nom: 'PIRATE' } })],
  ['S23', 'ANONyme DELETE /patients/{id}', () => req('DELETE', '/patients/999999')],
  ['S24', 'ANONyme POST /medicines', () => req('POST', '/medicines', { body: { nom: 'ANON-YME', dosage: '1mg' } })],
]) {
  const r = await fn();
  const bad = !(r.status === 401 || r.status === 403);
  (bad ? fail : pass)(id, label, bad ? `NON BLOQUE status=${r.status}` : `bloque (${r.status})`);
}

log('\n--- 3. Isolation multi-tenant (token etab9, en-tete X-Etablissement-Id=1) ---');
log('\n--- 4. verify-token (route utilisee par le frontend) ---');
{
  const r = await req('POST', '/etablissement/verify-token', { token: s.etabToken, etabId: s.etabId });
  (r.status === 200 ? pass : fail)('S40', 'verify-token avec token valide', `status=${r.status}`);
  const r2 = await req('POST', '/etablissement/verify-token', { token: 'jeton-bidon-000', etabId: s.etabId });
  ([401, 403].includes(r2.status) ? pass : fail)('S41', 'verify-token avec faux token', `status=${r2.status} ${truncate(r2.text, 100)}`);
  const r3 = await req('POST', '/etablissement/verify-token', {});
  (r3.status === 401 ? pass : fail)('S42', 'verify-token sans token', `status=${r3.status}`);
  const r4 = await req('GET', '/personnel/me', { token: s.staffToken, etabId: s.etabId });
  (r4.status === 200 ? pass : fail)('S43', 'GET /personnel/me avec token personnel', `status=${r4.status}`);
  const r5 = await req('GET', '/personnel/me', { etabId: s.etabId });
  (r5.status === 401 ? pass : fail)('S44', 'GET /personnel/me sans token', `status=${r5.status}`);
}

log('\n--- 5. Controle des roles ---');
{
  const r = await req('GET', '/billing/catalog', { token: s.staffToken, etabId: s.etabId });
  (r.status === 200 ? pass : fail)('S50', 'Admin voit le catalogue de tarifs', `status=${r.status}`);
  const inf = await req('POST', '/personnel/login', {
    etabId: s.etabId, token: s.etabToken,
    body: { etablissement_id: s.etabId, nom_complet: 'QA Infirmiere', password: 'audit1234' },
  });
  if (inf.status === 200) {
    const it = inf.json.token;
    const r1 = await req('GET', '/billing/catalog', { token: it, etabId: s.etabId });
    const r2 = await req('GET', '/financial-audit-logs', { token: it, etabId: s.etabId });
    (r1.status === 403 ? pass : fail)('S51', 'Infirmiere bloquee sur /billing/catalog (reserve admin)',
      r1.status === 403 ? '403 correct' : `status=${r1.status} - ROLE NON APPLIQUE`);
    (r2.status === 403 ? pass : fail)('S52', 'Infirmiere bloquee sur /financial-audit-logs (reserve admin)',
      r2.status === 403 ? '403 correct' : `status=${r2.status} - ROLE NON APPLIQUE`);
  } else {
    warn('S51', 'Connexion infirmiere impossible', `status=${inf.status} ${truncate(inf.text, 120)}`);
    warn('S52', 'Connexion infirmiere impossible', `status=${inf.status}`);
  }
}

log('\n--- 6. Robustesse et validation ---');
{
  const r = await req('GET', '/patients/abc');
  ([404, 422, 500].includes(r.status) ? pass : fail)('S70', 'GET /patients/abc (id non numerique)', `status=${r.status} ${truncate(r.text, 120)}`);
  const r2 = await req('GET', '/patients/999999');
  (r2.status === 404 ? pass : fail)('S71', 'GET /patients/999999 (inexistant)', `status=${r2.status} ${truncate(r2.text, 120)}`);
  const r3 = await req('POST', '/patients', {
    etabId: s.etabId,
    body: { nom: "'; DROP TABLE patients; --", prenom: '<script>alert(1)</script>', sexe: 'X', age: 'abc' },
  });
  ([400, 422].includes(r3.status) ? pass : warn)('S72', 'Validation creation patient (injection SQL/XSS + types invalides)',
    `status=${r3.status} ${truncate(r3.text, 200)}`);
  const r4 = await req('GET', '/subscription/current', { token: s.staffToken, etabId: s.etabId });
  (r4.status === 200 ? pass : fail)('S60', 'GET /subscription/current', `status=${r4.status} ${truncate(r4.text, 150)}`);
}

save();
for (const [id, label, path] of [
  ['S30', 'GET /patients', '/patients'],
  ['S31', 'GET /consultations', '/consultations'],
  ['S32', 'GET /dashboard/stats', '/dashboard/stats'],
  ['S33', 'GET /medicines', '/medicines'],
  ['S34', 'GET /rdv', '/rdv'],
]) {
  const r = await req('GET', path, { token: s.staffToken, etabId: 1 });
  const j = r.json || {};
  const arrs = [j.data, j.data?.patients, j.data?.data];
  const has = arrs.some((a) => Array.isArray(a) && a.length > 0);
  (has ? fail : pass)(id, `CROSS-TENANT ${label}`,
    has ? 'FUITE : donnees de l etablissement 1 accessibles avec le token de l etablissement 9' : `pas de fuite (status=${r.status})`);
}