// Inventaire croisé EXACT (imports relatifs) — lecture seule.
import fs from 'node:fs';
import path from 'node:path';
const base = 'd:\\www\\Rossini\\Salama_front\\src';
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== '_ARCHIVED_PAGES') walk(p); }
    else if (/\.(jsx|js|ts)$/.test(e.name)) files.push(p);
  }
})(base);
const cache = new Map(files.map(f => [f, fs.readFileSync(f, 'utf8')]));
function resolveImport(fromFile, spec) {
  if (!spec.startsWith('.')) return null;
  let p = path.resolve(path.dirname(fromFile), spec);
  const cands = [p, p + '.jsx', p + '.js', p + '.ts', path.join(p, 'index.js')];
  for (const c of cands) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
}
const importRe = /(?:from\s+['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\))/g;
const used = new Set();
for (const f of files) {
  const s = cache.get(f);
  let m;
  while ((m = importRe.exec(s)) !== null) {
    const spec = m[1] || m[2];
    const r = resolveImport(f, spec);
    if (r) used.add(r);
  }
}
const cssUsed = new Set();
for (const f of files) {
  const s = cache.get(f);
  for (const css of ['index.css', 'index-minimal.css', 'index-simple.css']) {
    if (s.includes(css)) cssUsed.add(css);
  }
}
const lines = [];
lines.push('USED_COUNT=' + used.size);
for (const f of files) {
  const rel = path.relative('d:\\www\\Rossini\\Salama_front\\src', f).replace(/\\/g, '/');
  lines.push((used.has(f) ? 'USED' : 'UNUSED') + '|' + rel);
}
lines.push('CSS:' + JSON.stringify([...cssUsed]));
fs.writeFileSync(process.env.TEMP + '\\deadmap.txt', lines.join('\n'), 'utf8');
console.log('OK');
