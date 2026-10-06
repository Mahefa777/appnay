// 02 - Parcours CRUD patient + validation + isolation  (champs conformes au modele)
import { say, call, ok, warn, listOf, R, H, ETAB_QA, MARK } from './lib.mjs';

say('1. PROTECTION EN ECRITURE DES PARAMETRES (PUT corps invalide = non destructif)');
for (const [role, h] of [['medecin', H.med], ['admin', H.admin]]) {
  const { status, text } = await call(`PUT /admin/parametres (${role}, corps vide)`, '/admin/parametres',
    { headers: h, method: 'PUT', body: { champ_inexistant: 'x' } });
  if (role === 'medecin') ok(status === 403, 'medecin refuse l ecriture des parametres', 'statut ' + status);
  else warn('admin accepte un corps sans champ connu ?', 'statut ' + status + ' ' + text.slice(0, 90));
}

say('2. PARCOURS PATIENT COMPLET (create -> lire -> modifier -> supprimer)');
const base = { nom: MARK + 'Nom', prenom: MARK + 'Prenom', sexe: 'M', age: 35,
  phone: '0340011223', address: 'Antananarivo', blood_type: 'O+', email: 'qa2610@salama.test' };
let pid = null;
{ const r = await call('POST /patients (valide)', '/patients', { method: 'POST', body: base });
  ok(r.status === 200 || r.status === 201, 'creation patient valide', 'statut ' + r.status);
  const p = listOf(r)[0] ?? r.json?.data?.patient ?? r.json?.patient ?? r.json?.data;
  pid = p?.id;
  console.log(`      id=${pid} dossier=${p?.numero_dossier} etab=${p?.etablissement_id}`);
  ok(p?.etablissement_id === ETAB_QA, 'patient rattache au bon etablissement', 'etab=' + p?.etablissement_id);
}
if (pid) {
  await call(`GET /patients/${pid}`, `/patients/${pid}`);
  const s = await call(`GET /patients/search?q=${MARK}`, `/patients/search?q=${MARK}`);
  ok(JSON.stringify(s.json).includes(MARK), 'recherche retrouve le patient cree', s.text.slice(0, 130));
  await call(`GET /patients/${pid}/medical-summary`, `/patients/${pid}/medical-summary`);
  await call(`GET /patients/${pid}/dossier-medical`, `/patients/${pid}/dossier-medical`);
  const up = await call(`PUT /patients/${pid}`, `/patients/${pid}`, { method: 'PUT', body: { ...base, address: 'Toamasina' } });
  ok(up.status === 200, 'modification patient', 'statut ' + up.status);
  const re = await call(`GET /patients/${pid} (persistance)`, `/patients/${pid}`);
  ok(JSON.stringify(re.json).includes('Toamasina'), 'modification persistee', re.text.slice(0, 110));
  const dup = await call(`POST /patients (doublon exact)`, '/patients', { method: 'POST', body: base });
  ok(!(dup.status === 200 || dup.status === 201), 'doublon exact refuse', 'statut ' + dup.status);
  const del = await call(`DELETE /patients/${pid}`, `/patients/${pid}`, { method: 'DELETE' });
  ok(del.status === 200 || del.status === 204, 'suppression patient', 'statut ' + del.status);
  const gone = await call(`GET /patients/${pid} (apres suppression)`, `/patients/${pid}`);
  ok(gone.status === 404, 'patient supprime introuvable', 'statut ' + gone.status);
}

say('3. VALIDATIONS SERVEUR (attendu 422)');
const cases = [
  ['corps vide', {}],
  ['nom vide', { ...base, nom: '' }],
  ['sexe invalide', { ...base, sexe: 'XYZ' }],
  ['age negatif', { ...base, age: -5 }],
  ['age aberrant (>150)', { ...base, age: 999999999 }],
  ['age decimal', { ...base, age: 12.7 }],
  ['telephone alphabetique', { ...base, phone: 'abc' }],
  ['telephone trop court', { ...base, phone: '1' }],
  ['telephone 200 caracteres', { ...base, phone: '0'.repeat(200) }],
  ['email invalide', { ...base, email: 'pas-un-email' }],
  ['date de naissance future', { ...base, date_of_birth: '2099-01-01' }],
  ['date impossible', { ...base, date_of_birth: '2000-02-31' }],
  ['nom 5000 caracteres', { ...base, nom: 'A'.repeat(5000) }],
  ['XSS dans le nom', { ...base, nom: '<script>alert(1)</script>' }],
  ['poids aberrant', { ...base, poids: 9999 }],
];
for (const [label, body] of cases) {
  const { status, text } = await call('POST /patients :: ' + label, '/patients', { method: 'POST', body });
  if (status === 422) ok(true, 'refus 422 ' + label);
  else if (status === 200 || status === 201) ok(false, 'ACCEPTE sans erreur : ' + label, 'statut ' + status + ' ' + text.slice(0, 100));
  else warn('statut inattendu ' + label, 'statut ' + status);
}

say('4. ISOLATION ET CAS LIMITES');
{ const r = await call('GET /patients?per_page=100', '/patients?per_page=100');
  const ets = [...new Set(listOf(r).map((p) => p.etablissement_id))];
  ok(ets.length <= 1 && (ets[0] ?? ETAB_QA) === ETAB_QA, 'liste limitee a l etablissement QA', 'etabs=' + JSON.stringify(ets)); }
{ const r = await call('GET /patients/999999', '/patients/999999');
  ok(r.status === 404, 'id inexistant -> 404', 'statut ' + r.status); }
{ const r = await call('GET /patients/abc', '/patients/abc');
  ok(r.status === 404, 'id non numerique -> 404', 'statut ' + r.status); }
{ const r = await call("GET /patients/1' OR '1'='1", "/patients/1'%20OR%20'1'%3D'1");
  console.log(`      injection dans le chemin -> ${r.status} ${r.text.slice(0, 90)}`); }

say('5. RECHERCHE / TRI / PAGINATION');
{ const r1 = await call('GET /patients?page=1&per_page=2', '/patients?page=1&per_page=2');
  const p1 = listOf(r1).map((p) => p.id);
  const r2 = await call('GET /patients?page=2&per_page=2', '/patients?page=2&per_page=2');
  const p2 = listOf(r2).map((p) => p.id);
  ok(p1.length === 2, 'per_page respecte', 'nb=' + p1.length);
  ok(!p1.some((id) => p2.includes(id)), 'page 2 ne repete pas la page 1', JSON.stringify({ p1, p2 }));
  console.log(`      meta/pagination: ${JSON.stringify(r1.json?.data?.pagination ?? r1.json?.meta ?? r1.json?.data?.total ?? null).slice(0, 160)}`); }
{ const r = await call('GET /patients?page=99999', '/patients?page=99999');
  console.log(`      page hors borne -> ${r.status}, elements=${listOf(r).length}`); }
{ const r = await call('GET /patients?per_page=5000', '/patients?per_page=5000');
  console.log(`      per_page=5000 -> ${r.status}, elements=${listOf(r).length}`);
  if (listOf(r).length > 200) warn('per_page non plafonne', listOf(r).length + ' elements renvoyes'); }
{ const r = await call('GET /patients?sort=nom&order=desc&per_page=5', '/patients?sort=nom&order=desc&per_page=5');
  ok(r.status === 200, 'tri accepte', 'statut ' + r.status);
  console.log(`      noms: ${JSON.stringify(listOf(r).map((p) => p.nom))}`); }
{ const r = await call('GET /patients?sexe=F&per_page=5', '/patients?sexe=F&per_page=5');
  ok(r.status === 200, 'filtre sexe accepte', 'statut ' + r.status + ' sexes=' + JSON.stringify([...new Set(listOf(r).map((p) => p.sexe))])); }
{ const r = await call('GET /patients?search=' + MARK, '/patients?search=' + MARK);
  ok(listOf(r).length > 0, 'recherche par nom fonctionne', 'nb=' + listOf(r).length); }
{ const r = await call('GET /patients?search=zzzzz_introuvable_xyz', '/patients?search=zzzzz_introuvable_xyz');
  console.log(`      aucun resultat -> ${r.status} ${JSON.stringify(r.json).slice(0, 150)}`); }
{ const r = await call('GET /patients/export', '/patients/export');
  console.log(`      export -> ${r.status}, type=${r.headers?.get?.('content-type')}, taille=${r.text.length} o`); }

console.log(`\n=== RESUME 02 : ${R.pass.length} OK / ${R.fail.length} echecs / ${R.warn.length} avert ===`);
R.fail.forEach((f) => console.log('  ECHEC - ' + f.label + ' :: ' + f.note));