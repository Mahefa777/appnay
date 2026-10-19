// Audit croisé des imports relatifs v2 : chemins absolus.
import fs from 'node:fs';
import path from 'node:path';
const base = 'd:\\www\\Rossini\\Salama_front\\src';
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(jsx|js|ts)$/.test(e.name)) files.push(p);
  }
})(base);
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
  'config/periodes.config.js',
];
const out = {};
for (const t of targets) {
  const stem = t.split('/').pop().replace(/\.(jsx|js|ts)$/, '');
  const importer = [];
  for (const f of files) {
    if (f.replace(/\\/g, '/').endsWith('/' + t)) continue;
    const s = cache.get(f);
    if (!(s.includes(stem))) continue;
    const lines = String(s).split('\n').map((l, i) => ({ l: String(l).trim(), i: i + 1 })).filter(x => x.l.includes(stem)).slice(0, 4).map(x => `${path.basename(f)}:${x.i}: ${x.l.slice(0, 130)}`);
    importer.push({ file: f, lines });
  }
  out[t] = importer;
}
fs.writeFileSync('d:\\www\\Rossini\\__qa\\front_refs.json', JSON.stringify(out, null, 1));
console.log('OK-ECRIT', Object.keys(out).length);
