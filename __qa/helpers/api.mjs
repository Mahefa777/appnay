import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
export const PTOK = S.pers_token;
export const TS = Date.now().toString(36).toUpperCase();

export const stats = { pass: 0, fail: 0, note: 0 };
export const notes = [];

export function check(id, label, cond, detail, extra = '') {
  if (cond) { stats.pass++; console.log(`OK   [${id}] ${label} -> ${detail}`); }
  else { stats.fail++; console.log(`FAIL [${id}] ${label} -> ${detail}`); if (extra) notes.push(`[${id}] ${label} :: ${extra}`); }
}
export function info(id, label, detail) { stats.note++; console.log(`INFO [${id}] ${label} -> ${detail}`); }
export function report(title) {
  console.log(`\n=== ${title} : PASS=${stats.pass} FAIL=${stats.fail} INFO=${stats.note} ===`);
  for (const n of notes) console.log('DETAIL:', n);
  return stats;
}

/** Requête API avec headers identiques à ceux envoyés par le navigateur. */
export async function q(method, endpoint, body, etab = '9') {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + PTOK,
    'X-Personnel-Token': PTOK,
  };
  if (etab) headers['X-Etablissement-Id'] = etab;
  const res = await fetch('http://127.0.0.1:8000/api' + endpoint, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data };
}

/** Extrait un compteur de lignes quel que soit le format de réponse. */
export function count(r) {
  const d = r.data;
  if (d?.data?.pagination?.total !== undefined) return d.data.pagination.total;
  if (d?.pagination?.total !== undefined) return d.pagination.total;
  if (d?.total !== undefined) return d.total;
  if (Array.isArray(d?.data)) return d.data.length;
  if (Array.isArray(d)) return d.length;
  return '?';
}
