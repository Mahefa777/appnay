/** QA T09 - Bug confirme : creation RDV annoncee reussie mais rien enregistre */
import { req, pass, fail, warn, log, login, save, truncate } from './api-lib.mjs';

const s = await login('audit.qa@salama.mg', 'audit1234', 'Admin QA', 'audit1234');
const H = { token: s.staffToken, etabId: s.etabId };
const pl = await req('GET', '/patients?per_page=1', H);
const patient = pl.json?.data?.patients?.[0];
const doc = (await req('GET', '/doctors', H)).json?.data?.[0];
log('patient=' + patient?.id + ' medecin=' + (doc?.id ?? 'AUCUN'));

// Le frontend appelle POST /rdv avec id_patient / date_rdv / heure_rdv / motif
// Erreurs revelees : id_utilisateur obligatoire + heure_rdv au format H:i:s (HH:MM:SS)
const mk = (o = {}) => ({
  id_patient: patient?.id,
  id_utilisateur: s.personnel?.id,
  date_rdv: '2026-10-15',
  heure_rdv: '14:30:00',
  motif: 'Controle QA API',
  ...o,
});
const body = mk();
const r = await req('POST', '/rdv', { ...H, body });
log('POST /rdv (champs complets) -> ' + r.status + ' ' + truncate(r.text, 300));

// Verification par relecture
const list = await req('GET', '/rdv', H);
const items = list.json?.data?.data || list.json?.data || [];
const trouve = Array.isArray(items) && items.some((x) => String(x.motif || '').includes('Controle QA API'));
log('relecture GET /rdv -> ' + list.status + ' nb=' + (Array.isArray(items) ? items.length : '?') + ' trouve=' + trouve);

if (trouve) {
  pass('V01', 'POST /rdv enregistre bien le rendez-vous', `status=${r.status} retrouve dans la liste`);
  const x = items.find((y) => String(y.motif || '').includes('Controle QA API'));
  if (x?.id) {
    const d = await req('DELETE', `/rdv/${x.id}`, H);
    log('  suppression test -> ' + d.status);
  }
} else {
  fail('V02', 'POST /rdv : succes annonce mais rendez-vous ABSENT de la base',
    `POST status=${r.status} reponse="${truncate((r.json?.message || r.text), 160)}" mais GET /rdv ne le retourne pas (nb=${Array.isArray(items) ? items.length : '?'})`);
}

// Variantes de nom de champ pour isoler la cause
log('--- Variantes de charge utile ---');
for (const [id, label, b] of [
  ['V03', 'champs complets (id_utilisateur + H:i:s)', mk()],
  ['V04', 'noms anglais', { patient_id: patient?.id, date: '2026-10-15', heure: '14:30:00', motif: 'Variante anglaise' }],
  ['V05', 'avec notes', mk({ motif: 'Controle QA notes', notes: 'note test' })],
  ['V06', 'avec statut planifie', mk({ motif: 'Controle QA statut', statut: 'planifie' })],
  ['V07', 'avec statut planifié (accent)', mk({ motif: 'Controle QA accent', statut: 'planifié' })],
]) {
  const rr = await req('POST', '/rdv', { ...H, body: b });
  const l = await req('GET', '/rdv', H);
  const it = l.json?.data?.data || l.json?.data || [];
  const motif = Array.isArray(it) ? it.map((x) => x.motif).filter(Boolean) : [];
  const ok = motif.some((m) => String(m).includes('Controle QA'));
  log(`  ${id} ${label} -> POST=${rr.status} retrouve=${ok} motifs_en_base=${JSON.stringify(motif)}`);
  if (ok) pass(id, `Variante acceptee et persistee : ${label}`, `status=${rr.status}`);
  else warn(id, `Variante : succes annonce mais non retrouve — ${label}`, `POST=${rr.status} ${truncate(rr.json?.message || rr.text, 120)}`);
}

// Validation des erreurs
log('--- Validation RDV ---');
for (const [id, label, b] of [
  ['V10', 'Corps vide', {}],
  ['V11', 'Patient inexistant', mk({ id_patient: 999999, motif: 'V11' })],
  ['V12', 'Date invalide', mk({ date_rdv: '32/13/2020', motif: 'V12' })],
  ['V13', 'Heure invalide', mk({ heure_rdv: '99:99', motif: 'V13' })],
  ['V14', 'Date passee (2020)', mk({ date_rdv: '2020-01-01', motif: 'V14' })],
  ['V15', 'Motif manquant', mk({ motif: undefined })],
  ['V16', 'Motif > 255 caracteres', mk({ motif: 'M'.repeat(300) })],
  ['V17', 'Date future (2099)', mk({ date_rdv: '2099-01-01', motif: 'V17' })],
  ['V18', 'id_utilisateur invalide', mk({ id_utilisateur: 999999, motif: 'V18' })],
]) {
  const rr = await req('POST', '/rdv', { ...H, body: b });
  log(`  ${id} ${label} -> ${rr.status} ${truncate(rr.json?.message || rr.json?.errors ? JSON.stringify(rr.json?.errors || rr.json?.message) : rr.text, 110)}`);
}

save();