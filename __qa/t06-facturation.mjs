/** QA T06 — Facturation, catalogue, paiements, sessions de soins */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
const uniq = Date.now().toString().slice(-5);
const catBase = (o = {}) => ({ code: 'QA-' + uniq + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(), name: 'QA Service ' + uniq, price: 15000, description: 'Service de test QA', ...o });

log('--- CATALOGUE : creation / modification / suppression ---');
{
  const r = await req('POST', '/billing/catalog', { ...H, body: catBase() });
  const created = [200, 201].includes(r.status);
  (created ? pass : fail)('B05', 'Creation service au catalogue', `status=${r.status} ${truncate(r.text, 200)}`);
  globalThis.__catId = created ? (r.json?.data?.service?.id ?? r.json?.data?.id ?? r.json?.id) : null;
  log('  service id=' + globalThis.__catId);
  if (created) {
    const g = await req('GET', `/billing/catalog/${globalThis.__catId}`, H);
    const it = g.json?.data?.service ?? g.json?.data;
    (Number(it?.price) === 15000 ? pass : fail)('B05b', 'Prix du service enregistre', `price=${it?.price}`);
    (it?.code ? pass : fail)('B05c', 'Code du service enregistre', `code=${it?.code}`);
    // Collision de code
    const dup = await req('POST', '/billing/catalog', { ...H, body: catBase({ code: 'QA-' + uniq }) });
    (dup.status === 422 ? pass : fail)('B05d', 'Code en double refuse', `status=${dup.status} ${truncate(dup.json?.errors?.code?.[0] || dup.text, 110)}`);
    // Modification
    const u = await req('PUT', `/billing/catalog/${globalThis.__catId}`, { ...H, body: { name: 'QA Service MODIFIE', price: 20000 } });
    (u.status === 200 ? pass : fail)('B05e', 'Modification du service', `status=${u.status} ${truncate(u.text, 140)}`);
    const g2 = await req('GET', `/billing/catalog/${globalThis.__catId}`, H);
    const it2 = g2.json?.data?.service ?? g2.json?.data;
    (Number(it2?.price) === 20000 ? pass : fail)('B05f', 'Nouveau prix persiste', `price=${it2?.price} name=${it2?.name}`);
    // Prix aberrant sur PUT
    const u2 = await req('PUT', `/billing/catalog/${globalThis.__catId}`, { ...H, body: { price: -777 } });
    (u2.status === 422 ? pass : warn)('B05g', 'PUT prix negatif refuse', `status=${u2.status}`);
    const g3 = await req('GET', `/billing/catalog/${globalThis.__catId}`, H);
    const it3 = g3.json?.data?.service ?? g3.json?.data;
    (Number(it3?.price) === 20000 ? pass : fail)('B05h', 'Prix intact apres refus', `price=${it3?.price}`);
  }
}
for (const [id, label, body] of [
  ['B06', 'Prix negatif', catBase({ code: 'QAN-' + uniq, name: 'N', price: -500 })],
  ['B07', 'Prix non numerique', catBase({ code: 'QAT-' + uniq, name: 'T', price: 'gratuit' })],
  ['B08', 'Nom manquant', { code: 'QAM-' + uniq, price: 1000 }],
  ['B09', 'Prix aberrant (1e12)', catBase({ code: 'QAH-' + uniq, name: 'H', price: 1e12 })],
  ['B0A', 'Prix a zero', catBase({ code: 'QAZ-' + uniq, name: 'Z', price: 0 })],
  ['B0B', 'Code manquant', { name: 'Sans code', price: 1000 }],
  ['B0C', 'Prix negatif + nom manquant', { price: -1 }],
]) {
  const r = await req('POST', '/billing/catalog', { ...H, body });
  const rejected = [400, 422].includes(r.status);
  (rejected ? pass : warn)(id, `Catalogue refuse : ${label}`,
    rejected ? `status=${r.status} ${truncate(r.json?.errors ? Object.entries(r.json.errors).map(([k,v])=>k+':'+v[0]).join(' ') : r.text, 130)}` : `ACCEPTE status=${r.status}`);
}

log('--- SESSIONS DE SOINS ---');
{
  const r = await req('GET', '/care-sessions', H);
  (r.status === 200 ? pass : fail)('B10', 'GET /care-sessions', `status=${r.status}`);
  const first = (r.json?.data?.data || r.json?.data || [])[0];
  log(`  session exemple: ${first ? 'id=' + first.id + ' statut=' + first.statut : 'aucune'}`);
  if (first) {
    for (const [id, label, url] of [
      ['B11', 'GET /care-sessions/{id}', `/care-sessions/${first.id}`],
      ['B12', 'GET /care-sessions/{id}/timeline', `/care-sessions/${first.id}/timeline`],
      ['B13', 'GET /care-sessions/{id}/billable-items', `/care-sessions/${first.id}/billable-items`],
    ]) {
      const rr = await req('GET', url, H);
      (rr.status === 200 ? pass : fail)(id, label, `status=${rr.status} ${truncate(rr.text, 110)}`);
    }
  }
}

log('--- FACTURES & PAIEMENTS ---');
for (const [id, label, url] of [
  ['B20', 'GET /invoices', '/invoices'],
  ['B21', 'GET /payments', '/payments'],
  ['B22', 'GET /billing-items', '/billing-items'],
]) {
  const r = await req('GET', url, H);
  (r.status === 200 ? pass : fail)(id, label, `status=${r.status} ${truncate(r.text, 120)}`);
}
{
  const r = await req('GET', '/invoices', H);
  const inv = (r.json?.data?.data || r.json?.data || [])[0];
  if (inv) {
    log(`  facture id=${inv.id} total=${inv.total_amount} paye=${inv.paid_amount} reste=${inv.remaining_amount} statut=${inv.status}`);
    const t = Number(inv.total_amount), p = Number(inv.paid_amount), rem = Number(inv.remaining_amount);
    (Math.abs((t - p) - rem) < 1 ? pass : fail)('B23', 'Cohérence facture : total - paye = restant',
      `total=${t} paye=${p} restant=${rem} ecart=${(t - p - rem).toFixed(2)}`);
    const rr = await req('GET', `/invoices/${inv.id}`, H);
    (rr.status === 200 ? pass : fail)('B24', 'GET /invoices/{id}', `status=${rr.status}`);
    const rp = await req('GET', `/invoices/${inv.id}/payments`, H);
    if (rp.status === 405) {
      const alt = await req('POST', `/invoices/${inv.id}/payments`, H);
      const alt2 = await req('GET', `/payments?invoice_id=${inv.id}`, H);
      log(`  GET=405 (methode non supportee) POST=${alt.status} GET /payments?invoice_id=${alt2.status}`);
      (alt2.status === 200 ? pass : warn)('B25', 'Liste des paiements d une facture accessible',
        `GET /invoices/{id}/payments renvoie 405 — methode GET non declaree ; accessible via /payments?invoice_id (${alt2.status})`);
    } else {
      (rp.status === 200 ? pass : fail)('B25', 'GET /invoices/{id}/payments', `status=${rp.status}`);
    }
  } else warn('B23', 'Aucune facture pour verifier la coherence', '');
}

log('--- AUDIT FINANCIER (admin) ---');
{
  const r = await req('GET', '/financial-audit-logs', H);
  (r.status === 200 ? pass : fail)('B30', 'GET /financial-audit-logs', `status=${r.status} n=${(r.json?.data?.data || r.json?.data || []).length}`);
}

log('--- NETTOYAGE ---');
if (globalThis.__catId) {
  const d = await req('DELETE', `/billing/catalog/${globalThis.__catId}`, H);
  log(`  suppression service ${globalThis.__catId}: ${d.status}`);
  ([200, 204].includes(d.status) ? pass : warn)('B40', 'Suppression du service de test', `status=${d.status}`);
}

save();