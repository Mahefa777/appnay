// Gestion de la liaison appareil <-> etablissement.
//
// Regle produit : une fois un etablissement choisi sur un navigateur/appareil,
// on l'y garde attache. On ne revient vers la connexion etablissement que si
// l'utilisateur demande explicitement a changer d'etablissement
// (forgetEtablissement), ou si le serveur a revoque le credential.
//
// Deux notions distinctes, auparavant confondues :
//   - la LIAISON (etablissement_bound + etablissement_data) : memoire durable
//     de l'etablissement de l'appareil. Elle ne survit qu'a forgetEtablissement.
//   - le CREDENTIAL (etablissement_token) : acces serveur, revoquable. S'il
//     meurt on le redemande, sans pour autant dissocier l'appareil.

const KEYS = {
  token: 'etablissement_token',
  data: 'etablissement_data',
  bound: 'etablissement_bound',
  forcedLogout: 'forced_logout_in_progress',
  fromLogin: 'from_etablissement_login',
  legacyId: 'etablissement_id',
};

const hasWindow = typeof window !== 'undefined' && !!window.localStorage;
// Referencer window.localStorage (et non le global) pour que le module reste
// utilisable hors navigateur et que le garde ci-dessus soit le seul jugé.
const storage = hasWindow ? window.localStorage : null;

const read = (key) => (storage ? storage.getItem(key) : null);
const write = (key, value) => { if (storage) storage.setItem(key, value); };
const drop = (key) => { if (storage) storage.removeItem(key); };

export function getEtablissementToken() {
  return read(KEYS.token);
}

export function getEtablissementCache() {
  const raw = read(KEYS.data);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// L'appareil est « lie » des qu'un etablissement y a ete choisi une fois.
// Le flag est recopie a chaque verification reussie : un vieux cache laisse par
// une version precedente se reconstitue tout seul au premier succes, au lieu de
// renvoyer l'utilisateur vers la connexion etablissement.
export function isEtablissementBound() {
  if (!storage) return false;
  if (read(KEYS.bound) === 'true') return true;
  if (read(KEYS.token) && getEtablissementCache()) {
    write(KEYS.bound, 'true');
    return true;
  }
  return false;
}

export function saveEtablissementSession(token, etablissement) {
  if (!storage) return;
  write(KEYS.token, token);
  write(KEYS.data, JSON.stringify(etablissement));
  write(KEYS.bound, 'true');
  clearForcedLogoutFlag();
}

export function saveEtablissementData(etablissement) {
  if (!storage) return;
  write(KEYS.data, JSON.stringify(etablissement));
  write(KEYS.bound, 'true');
}

// Retire uniquement l'acces serveur. La liaison de l'appareil est conservee :
// c'est ce qui evite de renvoyer l'utilisateur choisir son etablissement.
export function clearEtablissementToken() {
  drop(KEYS.token);
}

// Rupture definitive de la liaison : reserve au « Changer d'etablissement ».
export function forgetEtablissementStorage() {
  if (!storage) return;
  Object.values(KEYS).forEach(drop);
}

export function clearForcedLogoutFlag() {
  drop(KEYS.forcedLogout);
}

// Le drapeau de deconnexion forcee sert a eviter les requetes en serie pendant
// une meme session. Persiste, il empoisonnait l'appareil : verifyEtablissementToken
// court-circuitait sans interroger le serveur, ce qui faisait croire a un token
// mort et effacait l'etablissement a chaque ouverture. D'ou le nettoyage ici,
// evaluate avant l'evaluation de la constante plus bas.
clearForcedLogoutFlag();

export { KEYS as ETABLISSEMENT_STORAGE_KEYS };
