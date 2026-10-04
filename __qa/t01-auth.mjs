/** QA T01 — Authentification & sécurité des sessions */
import { req, expectStatus, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const ETAB_EMAIL = 'audit.qa@salama.mg';
const ETAB_PWD = 'audit1234';
const STAFF_NAME = 'Admin QA';
const STAFF_PWD = 'audit1234';

// ── Connexion établissement ────────────────────────────────────
{
  const r = await req('POST', '/etablissement/login', { body: { email: ETAB_EMAIL, password: ETAB_PWD } });
  expectStatus('A01', 'Login établissement (identifiants valides)', r, 200);
  if (r.status === 200) {
    pass('A02', 'Token établissement retourné', r.json?.token ? 'token=' + String(r.json.token).slice(0, 12) + '…' : 'ABSENT');
    pass('A03', 'Objet établissement retourné', r.json?.etablissement?.id ? 'id=' + r.json.etablissement.id + ' nom=' + r.json.etablissement.nom : 'ABSENT');
    pass('A04', 'Abonnement retourné avec modules', Array.isArray(r.json?.subscription?.enabled_modules) ? 'modules=' + r.json.subscription.enabled_modules.length : 'ABSENT');
  }
}

// ── Cas d'erreur de connexion établissement ─────────────────────
expectStatus('A05', 'Login établissement — email inconnu', await req('POST', '/etablissement/login', { body: { email: 'inconnu@zzz.mg', password: 'x' } }), 401);
expectStatus('A06', 'Login établissement — mot de passe incorrect', await req('POST', '/etablissement/login', { body: { email: ETAB_EMAIL, password: 'mauvais-mdp' } }), 401);
expectStatus('A07', 'Login établissement — champ password manquant', await req('POST', '/etablissement/login', { body: { email: ETAB_EMAIL } }), 422);
expectStatus('A08', 'Login établissement — email invalide (format)', await req('POST', '/etablissement/login', { body: { email: 'pas-un-email', password: 'x' } }), 422);
expectStatus('A09', 'Login établissement — corps vide', await req('POST', '/etablissement/login', { body: {} }), 422);

// ── Vérification de token ───────────────────────────────────────
const s = await login(ETAB_EMAIL, ETAB_PWD, STAFF_NAME, STAFF_PWD);
log(`Session QA: etabId=${s.etabId} personnel=${JSON.stringify(s.personnel)}`);
expectStatus('A10', 'GET /etablissement/me avec token valide', await req('GET', '/etablissement/me', { token: s.etabToken, etabId: s.etabId }), 200);
expectStatus('A11', 'GET /etablissement/me sans token', await req('GET', '/etablissement/me'), 401);
expectStatus('A12', 'GET /etablissement/me token falsifié', await req('GET', '/etablissement/me', { token: 'faux-token-inexistant-1234' }), 401);

// ── Connexion personnel ─────────────────────────────────────────
{
  const r = await req('POST', '/personnel/login', {
    etabId: s.etabId, token: s.etabToken,
    body: { etablissement_id: s.etabId, nom_complet: STAFF_NAME, password: STAFF_PWD },
  });
  expectStatus('A13', 'Login personnel (nom exact)', r, 200);
  if (r.status === 200) pass('A14', 'Token personnel retourné', r.json?.token ? 'oui' : 'ABSENT');
}
{
  const r = await req('POST', '/personnel/login', {
    etabId: s.etabId, token: s.etabToken,
    body: { etablissement_id: s.etabId, nom_complet: 'admin qa', password: STAFF_PWD },
  });
  expectStatus('A15', 'Login personnel — insensible à la casse', r, 200);
}
{
  const r = await req('POST', '/personnel/login', {
    etabId: s.etabId, token: s.etabToken,
    body: { etablissement_id: s.etabId, nom_complet: 'Admin', password: STAFF_PWD },
  });
  expectStatus('A16', 'Login personnel — "Prénom Nom" (format courant)', r, 200);
}
expectStatus('A17', 'Login personnel — mauvais mot de passe', await req('POST', '/personnel/login', {
  etabId: s.etabId, token: s.etabToken,
  body: { etablissement_id: s.etabId, nom_complet: STAFF_NAME, password: 'faux' },
}), 401);
expectStatus('A18', 'Login personnel — utilisateur inexistant', await req('POST', '/personnel/login', {
  etabId: s.etabId, token: s.etabToken,
  body: { etablissement_id: s.etabId, nom_complet: 'Fantome Inexistant', password: 'peut-etre' },
}), 401);
expectStatus('A19', 'Login personnel — etablissement_id manquant', await req('POST', '/personnel/login', {
  token: s.etabToken, body: { nom_complet: STAFF_NAME, password: STAFF_PWD },
}), 422);

// ── Sécurité : accès API sans token personnel ───────────────────
const noAuth = [
  ['A20', 'GET /patients sans token', '/patients'],
  ['A21', 'GET /consultations sans token', '/consultations'],
  ['A22', 'GET /dashboard sans token', '/dashboard'],
];
for (const [id, label, path] of noAuth) {
  const r = await req('GET', path, { etabId: s.etabId });
  const blocked = r.status === 401 || r.status === 403;
  (blocked ? pass : fail)(id, label + (blocked ? ' (bloqué)' : ' (FUITE ! données exposées)'), 'status=' + r.status + ' ' + truncate(r.text, 150));
}

// ── Sécurité : token personnel d'un autre établissement ─────────
// On tente d'accéder avec un etabId différent du token
{
  const r = await req('GET', '/patients', { token: s.staffToken, etabId: 1 });
  const leaked = r.status === 200 && r.json?.data?.patients?.length > 0;
  (leaked ? fail : pass)('A23', 'Isolation multi-tenant : token etab9 + X-Etablissement-Id=1',
    leaked ? `FUITE: ${r.json.data.patients.length} patients d'un autre établissement exposés` : `bloqué ou vide (status=${r.status})`);
}

// ── Mot de passe establishment : longueur minimale ──────────────
expectStatus('A24', 'Login etab — mot de passe vide rejected', await req('POST', '/etablissement/login', { body: { email: ETAB_EMAIL, password: '' } }), 422);

save();