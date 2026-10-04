/** QA T12 - Bugs reveles par les journaux serveur */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
const pl = await req('GET', '/patients?per_page=1', H);
const patient = pl.json?.data?.patients?.[0];
const today = new Date().toISOString().slice(0, 10);

// ── Bug 1 : glycemie avec unite → erreur SQL (Incorrect decimal value) ──
log('--- Bug glycemie : unite textuelle non geree ---');
{
  const base = {
    patient_id: patient.id, consultation_date: today, consultation_time: '15:00:00',
    reason: 'Glycemie QA', nom: patient.nom, prenom: patient.prenom, age: patient.age ?? 30, sexe: patient.sexe ?? 'M',
  };
  for (const [id, label, gly] of [
    ['G01', 'glycemie avec unite "1,20 g/L"', '1,20 g/L'],
    ['G02', 'glycemie "1.20"', '1.20'],
    ['G03', 'glycemie "1,20"', '1,20'],
    ['G04', 'glycemie "120"', '120'],
    ['G05', 'glycemie texte libre', 'normale'],
  ]) {
    const r = await req('POST', '/consultations', { ...H, body: { ...base, glycemie: gly, motif: 'Gly QA ' + id } });
    const ok = [200, 201].includes(r.status);
    if (ok) {
      const cid = r.json?.data?.consultation?.id ?? r.json?.data?.id;
      const g = await req('GET', `/consultations/${cid}`, H);
      const c = g.json?.data?.consultation ?? g.json?.data;
      (pass)(id, `Consultation avec ${label}`, `status=${r.status} glycemie enregistree=${JSON.stringify(c?.glycemie)}`);
      await req('DELETE', `/consultations/${cid}`, H);
    } else {
      const is500 = r.status >= 500;
      (is500 ? fail : pass)(id, `Consultation avec ${label}`,
        is500 ? `ERREUR SERVEUR 500 : ${truncate(r.json?.message || r.text, 130)} — l application plante au lieu de signaler une erreur de saisie`
              : `status=${r.status} ${truncate(r.json?.message || r.text, 110)}`);
    }
  }
}

// ── Bug 2 : regex de validation cassée (preg_match no ending delimiter) ──
log('--- Bug regex : validation qui leve une erreur interne ---');
{
  // On tente de provoquer la regex invalide via une valeur contenant un slash
  const r = await req('POST', '/consultations', {
    ...H,
    body: {
      patient_id: patient.id, consultation_date: today, consultation_time: '16:00:00',
      reason: 'Regex QA', nom: patient.nom, prenom: patient.prenom, age: patient.age ?? 30, sexe: patient.sexe ?? 'M',
      consultation_fee: '10/20',
    },
  });
  log(`  consultation_fee="10/20" -> ${r.status} ${truncate(r.json?.message || r.text, 140)}`);
  ([200, 201].includes(r.status) ? warn : pass)('G10', 'Montant avec slash gere', `status=${r.status}`);
  if ([200, 201].includes(r.status)) {
    const cid = r.json?.data?.consultation?.id ?? r.json?.data?.id;
    await req('DELETE', `/consultations/${cid}`, H);
  }
}
{
  // meme principe sur un champ de texte long contenant des caracteres speciaux
  const r = await req('POST', '/consultations', {
    ...H,
    body: {
      patient_id: patient.id, consultation_date: today, consultation_time: '17:00:00',
      reason: 'Regex QA 2', nom: patient.nom, prenom: patient.prenom, age: patient.age ?? 30, sexe: patient.sexe ?? 'M',
      poids: '70/80',
    },
  });
  log(`  poids="70/80" -> ${r.status} ${truncate(r.json?.message || r.text, 140)}`);
  ([200, 201].includes(r.status) ? warn : pass)('G11', 'Poids avec slash gere', `status=${r.status}`);
  if ([200, 201].includes(r.status)) {
    const cid = r.json?.data?.consultation?.id ?? r.json?.data?.id;
    await req('DELETE', `/consultations/${cid}`, H);
  }
}

// ── Bug 3 : colonne api_token absente -> erreurs dashboard ──
log('--- Bug api_token : colonne inexistante ---');
{
  // On appelle le dashboard avec un token etablissement : c est ce chemin qui plante
  const r = await req('GET', '/dashboard/stats', { token: s.etabToken });
  log(`  GET /dashboard/stats avec token etablissement -> ${r.status}`);
  ([200].includes(r.status) ? pass : fail)('G20', 'Dashboard avec token etablissement uniquement', `status=${r.status}`);
  // Sans token du tout : donnees globales de tous les etablissements
  const r2 = await req('GET', '/dashboard/stats');
  const d = r2.json?.data;
  (d ? warn : fail)('G21', 'Dashboard sans authentification',
    d ? `PUBLIC ! total_patients=${d.total_patients} (tous etablissements confondus) consultations=${d.total_consultations}` : `status=${r2.status}`);
}

// ── Bug 4 : donnees de reference (glycemie) ──
log('--- Autres conversions numeriques ---');
for (const [id, champ, val] of [
  ['G30', 'temperature', '38,5'],
  ['G31', 'temperature', '38.5'],
  ['G32', 'spo2', '98%'],
  ['G33', 'fc', '80 bpm'],
  ['G34', 'tension', '120/80'],
  ['G35', 'poids', '70 kg'],
  ['G36', 'taille', '1,75'],
]) {
  const r = await req('POST', '/consultations', {
    ...H,
    body: {
      patient_id: patient.id, consultation_date: today, consultation_time: '18:00:00',
      reason: 'Constantes ' + id, nom: patient.nom, prenom: patient.prenom, age: patient.age ?? 30, sexe: patient.sexe ?? 'M',
      [champ]: val,
    },
  });
  const ok = [200, 201].includes(r.status);
  let det = `status=${r.status}`;
  if (ok) {
    const cid = r.json?.data?.consultation?.id ?? r.json?.data?.id;
    const g = await req('GET', `/consultations/${cid}`, H);
    const c = g.json?.data?.consultation ?? g.json?.data;
    det += ` ${champ} enregistre=${JSON.stringify(c?.[champ])}`;
    await req('DELETE', `/consultations/${cid}`, H);
  }
  const is500 = r.status >= 500;
  (is500 ? fail : pass)(id, `Constante ${champ}="${val}"`,
    is500 ? `ERREUR SERVEUR 500 : ${truncate(r.json?.message || r.text, 120)}` : det);
}

save();