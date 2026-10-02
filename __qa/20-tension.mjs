import { q, check, info, report, TS } from './helpers/api.mjs';

/** Vérifie que la tension artérielle est réellement persistée. */
console.log('=== Tension artérielle (constante vitale) ===');

const base = {
  consultation_date: '2026-09-30',
  consultation_time: '11:00',
  reason: 'Test tension QA ' + TS,
  nom: 'Rakoto', prenom: 'QT' + TS, age: 40, sexe: 'M',
  telephone: '0340001111',
  type_consultation: 'consultation_generale',
};

// 1. tension au format français "12/8" (le format réellement saisi à l'écran)
let r = await q('POST', '/consultations', { ...base, tension: '12/8' });
let id1 = r.data?.data?.id;
check('T-01', 'Création consultation avec tension "12/8"', [200, 201].includes(r.status),
  `status=${r.status} id=${id1} tension_retournée=${JSON.stringify(r.data?.data?.tension)}`);

if (id1) {
  r = await q('GET', '/consultations/' + id1);
  check('T-02', 'Relecture : tension conservée en base', r.data?.data?.tension === '12/8',
    `valeur relue = ${JSON.stringify(r.data?.data?.tension)}`,
    'Colonne consultations.tension = varchar(50) MAIS la liste careNumericColumns la force en numérique → "12/8" devient null');

  // La fiche patient est-elle synchronisée ?
  const pid = r.data?.data?.patient_id;
  r = await q('GET', '/patients/' + pid);
  check('T-03', 'Tension synchronisée sur la fiche patient', r.data?.data?.tension === '12/8',
    `patient.tension = ${JSON.stringify(r.data?.data?.tension)}`);
  await q('DELETE', '/consultations/' + id1);
}

// 2. tension au format "120/80"
r = await q('POST', '/consultations', { ...base, tension: '120/80' });
let id2 = r.data?.data?.id;
if (id2) {
  r = await q('GET', '/consultations/' + id2);
  check('T-04', 'Tension "120/80" conservée', r.data?.data?.tension === '120/80', `valeur relue = ${JSON.stringify(r.data?.data?.tension)}`);
  await q('DELETE', '/consultations/' + id2);
}

// 3. tension simple
r = await q('POST', '/consultations', { ...base, tension: '12' });
let id3 = r.data?.data?.id;
if (id3) {
  r = await q('GET', '/consultations/' + id3);
  check('T-05', 'Tension "12" conservée', r.data?.data?.tension === '12', `valeur relue = ${JSON.stringify(r.data?.data?.tension)}`);
  await q('DELETE', '/consultations/' + id3);
}

// 4. glycemie
r = await q('POST', '/consultations', { ...base, glycemie: '1,20 g/L' });
let id4 = r.data?.data?.id;
check('T-06', 'Glycémie "1,20 g/L" acceptée sans erreur', [200, 201].includes(r.status), `status=${r.status} glycemie=${JSON.stringify(r.data?.data?.glycemie)}`);
if (id4) await q('DELETE', '/consultations/' + id4);

// 5. heure invalide
r = await q('POST', '/consultations', { ...base, consultation_time: '25:99' });
check('T-07', 'Heure "25:99" rejetée proprement', r.status === 422,
  `status=${r.status}`,
  'La regex ^\\d{2}:\\d{2}$ accepte 25:99 → MySQL rejette → 500 Server Error au lieu de 422');

report('Tension artérielle');
