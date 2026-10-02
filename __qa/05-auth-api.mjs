import { api } from './cdp.mjs';

const cases = [
  ['POST', '/etablissement/login', { email: 'audit.qa@salama.mg', password: 'audit1234' }],
  ['POST', '/etablissement/login', { email: 'audit.qa@salama.mg', password: 'mauvais' }],
  ['POST', '/etablissement/login', { email: 'inexistant@nulle-part.mg', password: 'audit1234' }],
  ['POST', '/etablissement/login', { email: 'pas-un-email', password: 'x' }],
  ['POST', '/etablissement/login', {}],
  ['POST', '/personnel/login', { etablissement_id: 9, nom_complet: 'Admin QA', password: 'audit1234' }],
  ['POST', '/personnel/login', { etablissement_id: 9, nom_complet: 'Admin QA', password: 'FAUX' }],
  ['POST', '/personnel/login', { etablissement_id: 9, nom_complet: 'Fantome', password: 'audit1234' }],
  ['POST', '/personnel/login', { etablissement_id: 1, nom_complet: 'Admin QA', password: 'audit1234' }],
];

for (const [m, url, body] of cases) {
  const r = await api(m, url, { body });
  console.log('---', url, JSON.stringify(body));
  console.log('   status:', r.status);
  console.log('   data:', JSON.stringify(r.data).slice(0, 400));
}
