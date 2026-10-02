// Test de logique pure du module etablissementSession (execution: node test_etablissement_session.mjs)
// Stubbe localStorage puis importe le module pour verifier les invariants de liaison.

const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
};

// Drapeau empoisonne laisse par une session precedente
store.set('forced_logout_in_progress', 'true');

const s = await import('./src/services/etablissementSession.js');

let ok = 0, ko = 0;
const check = (label, cond) => {
  if (cond) { ok++; console.log('  OK   ' + label); }
  else { ko++; console.log('  FAIL ' + label); }
};

console.log('[1] Demarrage: drapeau herite nettoie');
check('forced_logout_in_progress supprime a limport', !store.has('forced_logout_in_progress'));
check('non lie sans etablissement connu', s.isEtablissementBound() === false);

console.log('[2] Connexion etablissement = liaison de lappareil');
s.saveEtablissementSession('tok123', { id: 8, nom: 'Centre Salama' });
check('token enregistre', store.get('etablissement_token') === 'tok123');
check('donnees enregistrees', JSON.parse(store.get('etablissement_data')).id === 8);
check('appareil marque lie', store.get('etablissement_bound') === 'true');
check('isEtablissementBound vrai', s.isEtablissementBound() === true);

console.log('[3] Revocation: on perd le credential, PAS la liaison');
s.clearEtablissementToken();
check('token retire', !store.has('etablissement_token'));
check('liaison conservee', s.isEtablissementBound() === true);
check('nom de etablissement toujours connu', s.getEtablissementCache()?.nom === 'Centre Salama');

console.log('[4] Reconnexion: le credential revient');
s.saveEtablissementSession('tok456', { id: 8, nom: 'Centre Salama' });
check('nouveau token actif', s.getEtablissementToken() === 'tok456');
check('toujours lie', s.isEtablissementBound() === true);

console.log('[5] Cache de mise a jour (updateEtablissement / reload)');
s.saveEtablissementData({ id: 8, nom: 'Centre Salama Beta' });
check('nom mis a jour', s.getEtablissementCache()?.nom === 'Centre Salama Beta');
check('token intact apres saveEtablissementData', s.getEtablissementToken() === 'tok456');

console.log('[6] Migration d un cache herite (sans flag de liaison)');
store.clear();
store.set('etablissement_token', 'ancien_tok');
store.set('etablissement_data', JSON.stringify({ id: 3, nom: 'Ancien Centre' }));
check('lie par reconstitution', s.isEtablissementBound() === true);
check('flag recopie', store.get('etablissement_bound') === 'true');

console.log('[7] Seul forgetEtablissement dissocie');
s.forgetEtablissementStorage();
check('plus aucune cle etablissement',
  !store.has('etablissement_token') && !store.has('etablissement_data') && !store.get('etablissement_bound'));
check('isEtablissementBound faux', s.isEtablissementBound() === false);
check('getEtablissementCache null', s.getEtablissementCache() === null);

console.log('[8] JSON corrompu tolere');
store.set('etablissement_data', '{pas du json');
check('cache corrompu -> null sans exception', s.getEtablissementCache() === null);

console.log(`\nRESULTAT: ${ok} reussis, ${ko} echecs`);
process.exit(ko ? 1 : 0);
