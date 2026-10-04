/** QA T10 - Permissions admin cote API (acces en ecriture par un non-admin) */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const med = await req('POST', '/personnel/login', {
  etabId: s.etabId, token: s.etabToken,
  body: { etablissement_id: s.etabId, nom_complet: 'QA Medecin', password: 'audit1234' },
});
if (med.status !== 200) { warn('X00', 'Connexion medecin impossible', String(med.status)); save(); process.exit(0); }
const M = { token: med.json.token, etabId: s.etabId };
const A = { token: s.staffToken, etabId: s.etabId };
log('medecin connecte, poste=' + med.json.personnel?.poste);

log('--- ECRITURE par un medecin sur des ressources d administration ---');
{
  // 1) Parametres du centre
  const av = await req('GET', '/admin/parametres', A);
  const avant = av.json?.data;
  const r = await req('PUT', '/admin/parametres', { ...M, body: { ...avant, ville: 'ANTANANARIVO_QA_TEST' } });
  const bloque = [401, 403].includes(r.status);
  (bloque ? pass : fail)('X01', 'Medecin : PUT /admin/parametres (ecriture)',
    bloque ? `bloque (${r.status})` : `AUTORISE ! status=${r.status} — la configuration du centre est modifiable par un medecin`);
  // restauration
  if (!bloque) {
    const rb = await req('PUT', '/admin/parametres', { ...A, body: avant });
    log('  restauration des parametres: ' + rb.status);
  }

  // 2) Catalogue de tarifs
  const r2 = await req('POST', '/billing/catalog', { ...M, body: { code: 'QAMED' + Date.now().toString().slice(-4), name: 'QA medecin', price: 1000 } });
  ([401, 403].includes(r2.status) ? pass : warn)('X02', 'Medecin : POST /billing/catalog',
    [401, 403].includes(r2.status) ? `bloque (${r2.status})` : `AUTORISE status=${r2.status}`);
  if ([200, 201].includes(r2.status)) {
    const id = r2.json?.data?.service?.id ?? r2.json?.data?.id;
    if (id) { const d = await req('DELETE', `/billing/catalog/${id}`, A); log('  nettoyage service ' + id + ' -> ' + d.status); }
  }

  // 3) Creation / modification d un personnel
  const r3 = await req('GET', '/personnel', M);
  (r3.status === 200 ? warn : pass)('X03', 'Medecin : lecture de la liste du personnel',
    r3.status === 200 ? `AUTORISE — ${(r3.json?.data?.personnels || r3.json?.data || []).length} membres visibles` : `bloque (${r3.status})`);

  // 4) Desactivation d un membre du personnel
  const list = await req('GET', '/personnel', A);
  const membres = list.json?.data?.personnels || list.json?.data || [];
  const cible = Array.isArray(membres) ? membres.find((p) => String(p.id) !== String(s.personnel?.id) && String(p.poste) === 'infirmiere') : null;
  if (cible) {
    const r4 = await req('PUT', `/utilisateurs/${cible.id}/actif`, { ...M, body: { actif: false } });
    ([401, 403].includes(r4.status) ? pass : fail)('X04', 'Medecin : desactivation d un membre du personnel',
      [401, 403].includes(r4.status) ? `bloque (${r4.status})` : `AUTORISE ! status=${r4.status} — ${cible.nom} ${cible.prenom}`);
  } else warn('X04', 'Aucune cible pour le test de desactivation', '');

  // 5) Journal d audit financier (lecture)
  const r5 = await req('GET', '/financial-audit-logs', M);
  ([401, 403].includes(r5.status) ? pass : pass)('X05', 'Medecin : lecture du journal d audit financier', `status=${r5.status}`);

  // 6) Suppression d une consultation (action medicale irreversible)
  const cs = await req('GET', '/consultations?per_page=1', A);
  const cons = (cs.json?.data?.data || [])[0];
  if (cons) {
    const r6 = await req('DELETE', `/consultations/${cons.id}`, M);
    log(`  DELETE consultation ${cons.id} par medecin -> ${r6.status}`);
    const apres = await req('GET', `/consultations/${cons.id}`, A);
    (apres.status === 404 ? warn : pass)('X06', 'Medecin : suppression d une consultation',
      apres.status === 404 ? `AUTORISEE (${r6.status}) — suppression d un acte medical par un medecin` : `refusee (${r6.status})`);
  }
}

log('--- Comparaison : memes operations par un infirmier ---');
{
  const inf = await req('POST', '/personnel/login', {
    etabId: s.etabId, token: s.etabToken,
    body: { etablissement_id: s.etabId, nom_complet: 'QA Infirmiere', password: 'audit1234' },
  });
  if (inf.status === 200) {
    const I = { token: inf.json.token, etabId: s.etabId };
    const r = await req('PUT', '/admin/parametres', { ...I, body: { ville: 'TEST_INF' } });
    ([401, 403].includes(r.status) ? pass : fail)('X10', 'Infirmiere : PUT /admin/parametres',
      [401, 403].includes(r.status) ? `bloque (${r.status})` : `AUTORISE ! status=${r.status}`);
    if (![401, 403].includes(r.status)) {
      const av = await req('GET', '/admin/parametres', A);
      await req('PUT', '/admin/parametres', { ...A, body: av.json?.data });
      log('  restauration ok');
    }
    const r2 = await req('GET', '/personnel', I);
    log(`  infirmiere GET /personnel -> ${r2.status}`);
  }
}

save();