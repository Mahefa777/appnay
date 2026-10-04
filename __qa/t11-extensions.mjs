/** QA T11 - Extensions : offline, formats d URL, CORS, OPTIONS, donnees masquees, superadmin */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };

log('--- Donnees sensibles dans les reponses ---');
{
  const pl = await req('GET', '/patients?per_page=1', H);
  const p = (pl.json?.data?.patients || [])[0];
  const cles = p ? Object.keys(p) : [];
  log('  cles d un patient: ' + cles.join(', '));
  const fuite = cles.filter((k) => /password|mot_de_passe|token|secret|api_key/i.test(k));
  (fuite.length === 0 ? pass : fail)('Y01', 'Aucun champ sensible dans la reponse patient', fuite.length ? 'champs: ' + fuite.join(',') : 'aucun');
}
{
  const r = await req('GET', '/personnel', H);
  const txt = r.text;
  const fuitePwd = /password"\s*:\s*"(?!null|\*)/i.test(txt) || /bcrypt|\$2y\$/i.test(txt);
  (fuitePwd ? fail : pass)('Y02', 'Aucun hash de mot de passe renvoye par /personnel', fuitePwd ? 'FUITE : hash present' : 'aucun hash');
}

log('--- CORS / OPTIONS / entetes ---');
{
  const r = await req('OPTIONS', '/patients');
  log(`  OPTIONS /patients -> ${r.status} (Allow-Origin: ${r.headers.get('access-control-allow-origin') || 'absent'})`);
  ([200, 204].includes(r.status) ? pass : warn)('Y03', 'Preflight CORS gere', `status=${r.status}`);
}
{
  const r = await req('GET', '/patients', {
    etabId: s.etabId,
    headers: { Origin: 'https://site-malveillant.example' },
  });
  log(`  GET /patients avec origine tierce -> ${r.status} (Allow-Origin: ${r.headers.get('access-control-allow-origin') || 'absent'})`);
  const acao = r.headers.get('access-control-allow-origin');
  (acao !== '*' ? pass : fail)('Y04', 'CORS ne renvoie pas d origine ouverte (*)',
    acao === '*' ? 'ORIGINE OUVERTE — risque de fuite de donnees vers n importe quel site' : `restreint a "${acao}"`);
}

log('--- Methode HTTP incorrecte ---');
{
  const r = await req('DELETE', '/patients', H);
  ([405, 404].includes(r.status) ? pass : fail)('Y05', 'DELETE /patients (route collection) refuse', `status=${r.status}`);
  const r2 = await req('PATCH', '/patients/1', H);
  log(`  PATCH /patients/1 -> ${r2.status}`);
}

log('--- Tres gros payloads ---');
{
  const gros = { nom: 'A'.repeat(5000), prenom: 'B'.repeat(5000), sexe: 'M', age: 30, phone: '0340000000' };
  const r = await req('POST', '/patients', { ...H, body: gros });
  ([400, 413, 422].includes(r.status) ? pass : warn)('Y06', 'Payload de 10 Ko refuse proprement', `status=${r.status} ${truncate(r.text, 100)}`);
}
{
  const r = await req('POST', '/patients', { ...H, body: 'texte simple au lieu de JSON', headers: { 'Content-Type': 'application/json' } });
  log(`  Corps non-JSON -> ${r.status} ${truncate(r.text, 90)}`);
  ([400, 422].includes(r.status) ? pass : warn)('Y07', 'Corps non-JSON gere', `status=${r.status}`);
}

log('--- Routes declarees mais inaccessibles / ordre de declaration ---');
for (const [id, url] of [
  ['Y10', '/medicines/stock-alerts'],
  ['Y11', '/consultations/by-date'],
  ['Y12', '/patients/statistics'],
  ['Y13', '/traitements/statistiques'],
  ['Y14', '/analyses-registre/statistiques'],
]) {
  const r = await req('GET', url, H);
  const capture = r.status === 404 && /by-date|stock-alerts/.test(r.text);
  (capture ? fail : pass)(id, `Route statique ${url}`,
    capture ? `INACCESSIBLE — capturee par /{id} : ${truncate(r.text, 90)}` : `status=${r.status}`);
}

log('--- Endpoint public ---');
{
  const r = await req('GET', '/platform/info');
  (r.status === 200 ? pass : warn)('Y20', 'GET /platform/info (public)', `status=${r.status} ${truncate(r.text, 120)}`);
}

save();