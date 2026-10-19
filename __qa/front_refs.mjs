// Audit croisé des imports relatifs : lecture seule, sortie JSON.
import fs from 'node:fs';
import path from 'node:path';
const base = 'd:/www/Rossini/Salama_front/src';
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(jsx|js|ts)$/.test(e.name)) files.push(p);
  }
})('d:/www/Rossini/Salama_front/src');
const cache = new Map(files.map(f => [f, fs.readFileSync(f, 'utf8')]));
const targets = [
  'components/AdvancedConsultationModal.jsx', 'components/ConsultationModal.jsx',
  'components/OptimizedConsultationModal.jsx', 'components/SimpleConsultationModal.jsx',
  'components/RegistreCpnModal.jsx', 'components/RegistreEchoModal.jsx',
  'components/consultations/ConsultationCard.jsx', 'components/ui/LoadingButton.jsx',
  'components/ProtectedRoute.jsx', 'types.js', 'context/AppContext.jsx',
  'constants.js', 'services/dashboardService.js', 'services/doctorService.js',
  'services/api.js', 'mocks/pharmacyData.js', 'utils/fixNavigation.js',
  'hooks/useApi.js', 'hooks/useFormatCurrency.js', 'hooks/useSimpleConsultations.js',
  'hooks/useConsultationsDebug.js', 'hooks/useSimpleConsultationsDebug.js',
  'hooks/useTokenPolling.js', 'hooks/useConsultations.js', 'hooks/useDebounce.js',
  'hooks/usePermissions.jsx', 'lib/exportUtils.ts', 'lib/exportUtils.js',
  'config/periodes.config.js', 'index-minimal.css', 'index-simple.css',
];
const out = {};
for (const t of targets) {
  const stem = t.split('/').pop().replace(/\.(jsx|js|ts)$/, '');
  const importer = [];
  for (const f of files) {
    if (f.replace(/\\/g, '/').endsWith('/' + t)) continue;
    const s = cache.get(f);
    const has = s.includes(`/${stem}`) || s.includes(`./${stem}`) || s.includes(`../${stem}`) || s.includes(stem + '.jsx') || s.includes(stem + '.js') || s.includes(stem + '.ts') || s.includes(stem + '.css');
    if (!has) continue;
    // lignes exactes contenant le stem
    const lines = s.split('\n').map((l, i) => ({ l: l.trim(), i: i + 1 })).filter(x => x.l.includes(stem)).slice(0, 4).map(x => `${path.basename(f)}:${x.i}: ${x.l.slice(0, 110)}`);
    importer.push({ file: f.replace('d:/www/Rossini/Salama_front/', ''), lines });
  }
  out[t] = importer;
}
fs.writeFileSync('d:/www/Rossini/__qa/front_refs.json', JSON.stringify(out, null, 2));
console.log('OK', Object.keys(out).length, 'cibles');
