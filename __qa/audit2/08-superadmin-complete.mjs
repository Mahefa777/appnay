// 08 - Test complet Superadmin : toutes les fonctionnalités + création établissement
import { execFileSync } from 'node:child_process';

const API = 'http://127.0.0.1:8000/api';
const SA_TOKEN = '78|FdCrVAYbLfeNkRbHYBjzJ9ycrVaaqzDZX92ZCWvG9e666eb4';

const R = { pass: [], fail: [], warn: [], info: [] };
const say = (t) => console.log(`\n=== ${t} ===`);
const j = (t) => { try { return JSON.parse(t); } catch { return null; } };

async function call(label, path, { headers = {}, method = 'GET', body = null } = {}) {
  const t0 = performance.now();
  let r, text = '';
  try {
    r = await fetch(API + path, {
      method,
      headers: { Accept: 'application/json', Authorization: `Bearer ${SA_TOKEN}`, ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
      redirect: 'manual',
    });
    text = await r.text();
  } catch (e) { console.log(`[NET-ERR] ${label} ${e.message}`); R.fail.push({ label, note: 'reseau' }); return { status: 0, text: '' }; }
  const ms = Math.round(performance.now() - t0);
  console.log(`[${String(r.status).padEnd(3)}] ${String(ms).padStart(5)}ms  ${label.padEnd(60)} ${text.replace(/\s+/g, ' ').slice(0, 160)}`);
  return { status: r.status, text, json: j(text), ms };
}
const ok = (cond, label, note = '') => { (cond ? R.pass : R.fail).push({ label, note }); console.log(`   -> ${cond ? 'OK   ' : 'ECHEC'} ${label}${note ? ' :: ' + note : ''}`); };
const warn = (label, note = '') => { R.warn.push({ label, note }); console.log(`   -> AVERT ${label}${note ? ' :: ' + note : ''}`); };
const info = (label, note = '') => { R.info.push({ label, note }); console.log(`   -> INFO  ${label}${note ? ' :: ' + note : ''}`); };

// ──────────────────────────────────────────────────────────────────────────────
// 1. AUTHENTIFICATION SUPERADMIN (Sanctum)
say('1. AUTHENTIFICATION SUPERADMIN (Sanctum token)');
const me = await call('GET /auth/user (me)', '/auth/user');
ok(me.status === 200 && me.json?.data?.role === 'superadmin', 'superadmin authentifie', me.status === 200 ? me.json.data.email : 'statut ' + me.status);

// ──────────────────────────────────────────────────────────────────────────────
// 2. STATS GLOBALES SUPERADMIN
say('2. STATS GLOBALES SUPERADMIN');
const gstats = await call('GET /admin/stats', '/admin/stats');
ok(gstats.status === 200, 'stats globales accessibles', JSON.stringify(gstats.json?.data));
if (gstats.json?.data) info('etablissements', gstats.json.data.etablissements);

// ──────────────────────────────────────────────────────────────────────────────
// 3. GESTION DES ETABLISSEMENTS
say('3. GESTION DES ETABLISSEMENTS (CRUD)');

// 3.1 List
const list = await call('GET /admin/etablissements', '/admin/etablissements');
ok(list.status === 200, 'liste etablissements', `total=${list.json?.total}`);
if (list.json?.data) {
  info('etablissements', list.json.data.map(e => `${e.id}:${e.nom}(${e.is_active?'actif':'inactif'})`).join(', '));
}

// 3.2 Show first
if (list.json?.data?.length > 0) {
  const firstId = list.json.data[0].id;
  const show = await call(`GET /admin/etablissements/${firstId}`, `/admin/etablissements/${firstId}`);
  ok(show.status === 200, 'detail etablissement', show.json?.data?.nom);
}

// 3.3 Update (test petit element insignifiant : modification ville)
say('3b. UPDATE ETABLISSEMENT (test ville)');
if (list.json?.data?.length > 0) {
  const firstId = list.json.data[0].id;
  const upd = await call(`PUT /admin/etablissements/${firstId} (ville)`, `/admin/etablissements/${firstId}`, { method: 'PUT', body: { ville: 'Antananarivo-TEST' } });
  ok(upd.status === 200, 'modification ville', upd.json?.data?.nom);
  // Remettre original
  await call(`PUT /admin/etablissements/${firstId} (ville reset)`, `/admin/etablissements/${firstId}`, { method: 'PUT', body: { ville: 'Antananarivo' } });
}

// 3.4 Toggle active
say('3c. TOGGLE ACTIVE');
if (list.json?.data?.length > 0) {
  const lastId = list.json.data[list.json.data.length - 1].id;
  const tog = await call(`PUT /admin/etablissements/${lastId}/toggle-active`, `/admin/etablissements/${lastId}/toggle-active`, { method: 'PUT' });
  ok(tog.status === 200, 'toggle active', `is_active=${tog.json?.is_active}, token_revoked=${tog.json?.token_revoked}`);
  // Remettre
  await call(`PUT /admin/etablissements/${lastId}/toggle-active (reset)`, `/admin/etablissements/${lastId}/toggle-active`, { method: 'PUT' });
}

// 3.5 Reset password
say('3d. RESET PASSWORD');
if (list.json?.data?.length > 0) {
  const lastId = list.json.data[list.json.data.length - 1].id;
  const rpw = await call(`PUT /admin/etablissements/${lastId}/reset-password`, `/admin/etablissements/${lastId}/reset-password`, { method: 'PUT', body: { password: 'nouveau123' } });
  ok(rpw.status === 200, 'reset password', rpw.json?.message);
}

// ──────────────────────────────────────────────────────────────────────────────
// 4. ABONNEMENTS - PLANS
say('4. ABONNEMENTS - PLANS');
const plans = await call('GET /admin/subscriptions/plans', '/admin/subscriptions/plans');
ok(plans.status === 200, 'liste plans', JSON.stringify(plans.json?.data?.map?.(p => `${p.name}:${p.display_name}`) || 'none'));
if (plans.json?.data?.length > 0) {
  const firstPlanId = plans.json.data[0].id;
  const showPlan = await call(`GET /admin/subscriptions/plans/${firstPlanId}`, `/admin/subscriptions/plans/${firstPlanId}`);
  ok(showPlan.status === 200, 'detail plan', showPlan.json?.data?.display_name);
}

// 4b. Modules definitions
const mods = await call('GET /admin/subscriptions/modules/definitions', '/admin/subscriptions/modules/definitions');
ok(mods.status === 200, 'definitions modules', JSON.stringify(mods.json?.data?.map?.(m => `${m.module_key}:${m.module_name}`) || 'none'));

// ──────────────────────────────────────────────────────────────────────────────
// 5. ABONNEMENTS - SUBSCRIPTIONS
say('5. ABONNEMENTS - SUBSCRIPTIONS');
const subs = await call('GET /admin/subscriptions', '/admin/subscriptions');
ok(subs.status === 200, 'liste subscriptions', JSON.stringify(subs.json?.data?.map?.(s => `${s.id}:etab${s.etablissement_id}:${s.status}`) || 'none'));
if (subs.json?.data?.length > 0) {
  const firstSubId = subs.json.data[0].id;
  const showSub = await call(`GET /admin/subscriptions/${firstSubId}`, `/admin/subscriptions/${firstSubId}`);
  ok(showSub.status === 200, 'detail subscription', showSub.json?.data?.plan?.display_name);
}

// Stats subscriptions
const subStats = await call('GET /admin/subscriptions/stats', '/admin/subscriptions/stats');
ok(subStats.status === 200, 'stats subscriptions', JSON.stringify(subStats.json?.data));

// ──────────────────────────────────────────────────────────────────────────────
// 6. PARAMETRES GLOBAUX SUPERADMIN
say('6. PARAMETRES GLOBAUX SUPERADMIN');
const settings = await call('GET /admin/settings', '/admin/settings');
ok(settings.status === 200, 'settings accessibles', JSON.stringify(settings.json?.data).slice(0, 200));

// ──────────────────────────────────────────────────────────────────────────────
// 7. DEMANDES D'UPGRADE
say('7. DEMANDES D\'UPGRADE');
const upReqs = await call('GET /admin/subscription-upgrade-requests', '/admin/subscription-upgrade-requests');
ok(upReqs.status === 200, 'liste demandes upgrade', JSON.stringify(upReqs.json?.data?.map?.(r => `${r.id}:etab${r.etablissement_id}:${r.status}`) || 'none'));

// ──────────────────────────────────────────────────────────────────────────────
// 8. TRANSACTIONS ADMIN
say('8. TRANSACTIONS ADMIN');
const trans = await call('GET /admin/transactions', '/admin/transactions');
ok(trans.status === 200, 'transactions accessibles', trans.text.slice(0, 100));
const transStats = await call('GET /admin/transactions/stats', '/admin/transactions/stats');
ok(transStats.status === 200, 'stats transactions', JSON.stringify(transStats.json?.data));

// ──────────────────────────────────────────────────────────────────────────────
// 9. FINANCIAL AUDIT LOGS
say('9. FINANCIAL AUDIT LOGS');
const audit = await call('GET /financial-audit-logs', '/financial-audit-logs');
ok(audit.status === 200, 'audit logs accessibles', audit.text.slice(0, 100));

// ──────────────────────────────────────────────────────────────────────────────
// 10. PLATEFORME INFO PUBLIQUE
say('10. PLATEFORME INFO PUBLIQUE');
const pub = await call('GET /platform/info', '/platform/info');
ok(pub.status === 200, 'plateforme info publique', JSON.stringify(pub.json?.data).slice(0, 200));

// ──────────────────────────────────────────────────────────────────────────────
// 11. PETIT ELEMENT INSIGNIFIANT : VERIFICATION CHAMP "premier_acces" dans creation etablissement
say('11. PETIT ELEMENT INSIGNIFIANT : premier_acces = false par defaut');
// Ce champ est defini a false dans EtablissementManagerController::store ligne 124
// On verifie via tinker avec un fichier temporaire pour eviter les problemes d'echappement
try {
  const phpCode = `<?php
require 'D:/www/Rossini/SalamaBack/vendor/autoload.php';
$app = require 'D:/www/Rossini/SalamaBack/bootstrap/app.php';
$app->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap();
$etabs = \\App\\Models\\Etablissement::all(['id','nom','premier_acces'])->map(fn(e)=>['id'=>$e->id,'nom'=>$e->nom,'premier_acces'=>$e->premier_acces]);
echo json_encode($etabs);
`;
  const tmpFile = 'D:\\www\\Rossini\\__qa\\audit2\\check_premier_acces.php';
  const fs = await import('node:fs');
  fs.writeFileSync(tmpFile, phpCode);
  const res = execFileSync('php', [tmpFile], { cwd: 'D:\\www\\Rossini\\SalamaBack', encoding: 'utf8' }).trim();
  info('premier_acces valeurs', res);
  ok(res.includes('"premier_acces":false') || res.includes('"premier_acces":0'), 'premier_acces par defaut = false (ou 0)');
  fs.unlinkSync(tmpFile);
} catch (e) {
  warn('verification premier_acces via tinker', e.message);
}

// ──────────────────────────────────────────────────────────────────────────────
// 12. CREATION D'UN ETABLISSEMENT (FIN)
say('12. CREATION D\'UN ETABLISSEMENT (FIN DU TEST)');
const newEtab = {
  nom: 'Centre Test Superadmin QA',
  email: `superadmin-qa-${Date.now()}@salama.test`,
  password: 'TestPassword123',
  password_confirmation: 'TestPassword123',
  telephone: '0340000000',
  adresse: 'Lot 123 Test',
  ville: 'Antananarivo'
};
const create = await call('POST /admin/etablissements (creation)', '/admin/etablissements', { method: 'POST', body: newEtab });
ok(create.status === 201, 'creation etablissement reussie', `id=${create.json?.data?.id}, nom=${create.json?.data?.nom}`);

if (create.json?.data?.id) {
  const newId = create.json.data.id;
  // Verifier qu'il est bien dans la liste
  const checkList = await call('GET /admin/etablissements (verif creation)', '/admin/etablissements');
  const found = checkList.json?.data?.some(e => e.id === newId);
  ok(found, 'nouvel etablissement visible dans la liste', found ? 'oui' : 'non');
  
  // Verifier detail
  const detail = await call(`GET /admin/etablissements/${newId}`, `/admin/etablissements/${newId}`);
  ok(detail.status === 200, 'detail nouvel etablissement', detail.json?.data?.nom);
  ok(detail.json?.data?.is_active === true, 'etablissement actif par defaut', 'is_active=true');
  ok(detail.json?.data?.premier_acces === false, 'premier_acces = false par defaut', 'premier_acces=false');
  
  // Nettoyage : supprimer l'etablissement de test
  const del = await call(`DELETE /admin/etablissements/${newId} (nettoyage)`, `/admin/etablissements/${newId}`, { method: 'DELETE', body: { confirm: true } });
  ok(del.status === 200, 'suppression etablissement test', del.json?.message);
}

// ──────────────────────────────────────────────────────────────────────────────
// RESUME
console.log(`\n=== RESUME SUPERADMIN COMPLET ===`);
console.log(`OK:     ${R.pass.length}`);
console.log(`ECHEC:  ${R.fail.length}`);
console.log(`AVERT:  ${R.warn.length}`);
console.log(`INFO:   ${R.info.length}`);

if (R.fail.length) {
  console.log('\nECHECS:');
  R.fail.forEach(f => console.log(`  - ${f.label} :: ${f.note}`));
}
if (R.warn.length) {
  console.log('\nAVERTISSEMENTS:');
  R.warn.forEach(w => console.log(`  - ${w.label} :: ${w.note}`));
}