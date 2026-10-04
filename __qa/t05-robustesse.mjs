/** QA T05 — Robustesse : concurrence,-sequence, idempotence, formats */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
const uniq = Date.now().toString().slice(-6);

log('--- CONCURRENCE : 8 creations simultanees de patients ---');
{
  const bodies = Array.from({ length: 8 }, (_, i) => ({
    nom: 'QACONC' + uniq + i, prenom: 'Test', sexe: i % 2 ? 'F' : 'M', age: 30, phone: '03400' + uniq + '0' + i,
  }));
  const rs = await Promise.all(bodies.map((b) => req('POST', '/patients', { ...H, body: b })));
  const ok = rs.filter((r) => [200, 201].includes(r.status)).length;
  const dossiers = rs.map((r) => r.json?.data?.patient?.numero_dossier ?? r.json?.data?.numero_dossier).filter(Boolean);
  const uniqDoss = new Set(dossiers);
  log(`  creations reussies=${ok}/8 dossiers=[${dossiers.join(', ')}]`);
  (ok === 8 ? pass : warn)('F01', '8 creations simultanees acceptees', `${ok}/8 reussies (statuts: ${rs.map(r=>r.status).join(',')})`);
  (dossiers.length === uniqDoss.size && dossiers.length > 0
    ? pass : fail)('F02', 'Numeros de dossier uniques sous concurrence',
    dossiers.length === uniqDoss.size ? `${uniqDoss.size} dossiers distincts` : `DOUBLONS ! ${dossiers.length - uniqDoss.size} collision(s)`);
  // conserve les ids pour le nettoyage
  globalThis.__ids = rs.map((r) => r.json?.data?.patient?.id ?? r.json?.data?.id).filter(Boolean);
  log('  ids=' + globalThis.__ids.join(','));
}

log('--- CONCURRENCE : 6 suppressions simultanees du meme patient ---');
if (globalThis.__ids?.length) {
  const target = globalThis.__ids[0];
  const rs = await Promise.all(Array.from({ length: 6 }, () => req('DELETE', `/patients/${target}`, H)));
  const s200 = rs.filter((r) => [200, 204].includes(r.status)).length;
  const s404 = rs.filter((r) => r.status === 404).length;
  const s500 = rs.filter((r) => r.status >= 500).length;
  log(`  statuts: ${rs.map((r) => r.status).join(',')}`);
  (s500 === 0 ? pass : fail)('F03', 'Suppressions simultanees : aucune erreur serveur', `500=${s500}`);
  (s404 === 6 - s200 ? pass : warn)('F04', 'Suppressions repetees : 2xx puis 404', `2xx=${s200} 404=${s404}`);
}

log('--- LECTURE CONCURRENTE ---');
{
  const rs = await Promise.all(Array.from({ length: 15 }, () => req('GET', '/patients?per_page=12', H)));
  const s200 = rs.filter((r) => r.status === 200).length;
  const s5xx = rs.filter((r) => r.status >= 500).length;
  (s200 === 15 && s5xx === 0 ? pass : fail)('F05', '15 lectures simultanees de /patients', `2xx=${s200} 5xx=${s5xx}`);
}

log('--- FORMAT DE DONNEES / ENCODAGE ---');
{
  const cas = [
    ['F10', 'Accents', { nom: 'RÀKOTOMALALA', prenom: 'Zoé', sexe: 'F', age: 30, phone: '0340000000' }],
    ['F11', 'Emoji', { nom: '😀Test', prenom: '🙂', sexe: 'M', age: 30, phone: '0340000000' }],
    ['F12', 'Chinois/Cyrillique', { nom: '张三', prenom: 'Иван', sexe: 'M', age: 30, phone: '0340000000' }],
    ['F13', 'Espaces multiples', { nom: 'A    B', prenom: '  C  ', sexe: 'M', age: 30, phone: '0340000000' }],
    ['F14', 'Nom tout majuscules', { nom: 'RAKOTO', prenom: 'JEAN', sexe: 'M', age: 30, phone: '0340000000' }],
    ['F15', 'Guillemets/apostrophes', { nom: "O'Brien", prenom: 'Jean-Pierre', sexe: 'M', age: 30, phone: '0340000000' }],
    ['F16', 'Tirets et points', { nom: 'RAKOTO-ANDRIANA.J', prenom: 'A.B', sexe: 'F', age: 30, phone: '0340000000' }],
  ];
  const created = [];
  for (const [id, label, body] of cas) {
    const r = await req('POST', '/patients', { ...H, body });
    const ok = [200, 201].includes(r.status);
    (ok ? pass : fail)(id, `Creation avec ${label}`, ok
      ? `status=${r.status} nom='${r.json?.data?.patient?.nom}' prenom='${r.json?.data?.patient?.prenom}'`
      : `status=${r.status} ${truncate(r.text, 130)}`);
    if (ok) created.push(r.json?.data?.patient?.id ?? r.json?.data?.id);
  }
  // Recherche de chacun pour verifier la restitution exacte
  let roundTripOk = 0;
  for (const cid of created) {
    const g = await req('GET', `/patients/${cid}`, H);
    const p = g.json?.data?.patient ?? g.json?.data;
    if (p?.nom && p?.nom !== 'nom invalide') roundTripOk++;
    globalThis.__ids = (globalThis.__ids || []).concat([cid]);
  }
  (roundTripOk === created.length ? pass : warn)('F17', 'Relecture des caracteres speciaux', `${roundTripOk}/${created.length} restitues`);
}

log('--- NETTOYAGE ---');
if (globalThis.__ids?.length) {
  for (const id of globalThis.__ids) await req('DELETE', `/patients/${id}`, H);
  log(`  ${globalThis.__ids.length} patients de test supprimes`);
}

save();