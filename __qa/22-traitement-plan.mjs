import { q, check, info, report, TS } from './helpers/api.mjs';

/**
 * Plan de traitement : prise de constantes horodatée, correction d'une prise
 * existante et suppression. Chaque test doit rester une ligne distincte de
 * l'historique, datée par son heure de mesure.
 *
 * Le dossier est créé pour l'établissement de la session QA puis supprimé.
 */
console.log('=== Plan de traitement : constantes horodatées ===');

// (défaut de q()) : établissement de la session QA
const jour = `2026-10-${String((TS.length % 9) + 1).padStart(2, '0')}`;

// 1. Dossier de test avec un plan et une première prise
let r = await q('POST', '/traitements', {
  nom: 'QA',
  prenom: 'Plan' + TS,
  sexe: 'M',
  age: '40',
  telephone: '0340000000',
  statut: 'traitement_continue',
  ta: '12/8',
  temperature: '37,0',
  traitements: [{ medicament: 'Paracétamol 500', date: jour }],
});

const dossierId = r.data?.data?.id;
check('TP-01', 'Dossier de test créé', [200, 201].includes(r.status) && !!dossierId,
  `status=${r.status} id=${dossierId}`,
  'Création impossible : vérifier la session QA.');

if (!dossierId) {
  report('Plan de traitement');
  process.exit(1);
}

r = await q('GET', `/traitements/${dossierId}`);
check('TP-02', 'GET dossier renvoie le plan et son historique',
  r.status === 200 && Array.isArray(r.data?.data?.traitements) && Array.isArray(r.data?.data?.signes_vitaux_historique),
  `status=${r.status} traitements=${r.data?.data?.traitements?.length} prises=${r.data?.data?.signes_vitaux_historique?.length}`);

const priseInitiale = (r.data?.data?.signes_vitaux_historique || [])[0];
check('TP-03', 'La création du dossier date sa première prise',
  !!priseInitiale && priseInitiale.ta === '12/8',
  `ta=${priseInitiale?.ta} mesurée=${priseInitiale?.measured_at}`);

// 2. Deux prises distinctes, à deux heures différentes
r = await q('POST', `/traitements/${dossierId}/signes-vitaux`,
  { ta: '13/8', temperature: '38,5', spo2: '97', fc: '80', glycemie: '1,20 g/L', measured_at: `${jour}T08:15` });
const prise1 = r.data?.data?.id;
check('TP-04', 'Nouvelle prise enregistrée avec son heure', [200, 201].includes(r.status) && !!prise1,
  `status=${r.status} id=${prise1} mesurée=${r.data?.data?.measured_at}`);

r = await q('POST', `/traitements/${dossierId}/signes-vitaux`,
  { ta: '11,5/7', temperature: '36,8', spo2: '99', fc: '72', measured_at: `${jour}T20:45` });
const prise2 = r.data?.data?.id;
check('TP-05', 'Deuxième prise : les tests ne s’écrasent pas', [200, 201].includes(r.status) && prise2 && prise2 !== prise1,
  `status=${r.status} id=${prise2}`);

// 3. Valeurs conservées (tension « 12/8 », glycémie avec unité)
r = await q('GET', `/traitements/${dossierId}/signes-vitaux`);
const prises = r.data?.data || [];
const p1 = prises.find((p) => p.id === prise1);
const p2 = prises.find((p) => p.id === prise2);
check('TP-06', 'Prise du matin retrouvée avec ses valeurs',
  !!p1 && p1.ta === '13/8' && Math.round(Number(p1.temperature)) === 39 && Number(p1.glycemie) === 1.2,
  `ta=${p1?.ta} t°=${p1?.temperature} glyc=${p1?.glycemie} heure=${p1?.measured_at}`);
check('TP-07', 'Prise du soir retrouvée avec ses valeurs',
  !!p2 && p2.ta === '11,5/7' && Math.round(Number(p2.temperature)) === 37,
  `ta=${p2?.ta} t°=${p2?.temperature} heure=${p2?.measured_at}`);
check('TP-08', 'Historique trié du plus récent au plus ancien',
  prises.length === 3 && !prises.some((p, i) => i > 0 && new Date(prises[i - 1].measured_at) < new Date(p.measured_at)),
  prises.map((p) => String(p.measured_at).slice(11, 16)).join(' > '));

// 4. Correction d'une prise existante
const heureCorrigee = `${jour}T21:30`;
r = await q('PUT', `/traitements/${dossierId}/signes-vitaux/${prise2}`,
  { ta: '11/6', temperature: '36,5', spo2: '99', fc: '70', glycemie: '0,95', measured_at: heureCorrigee });
check('TP-09', 'Correction d’une prise déjà enregistrée',
  r.status === 200 && String(r.data?.data?.measured_at || '').startsWith(heureCorrigee),
  `status=${r.status} mesurée=${r.data?.data?.measured_at} ta=${r.data?.data?.ta}`);

r = await q('GET', `/traitements/${dossierId}/signes-vitaux`);
const corrigee = (r.data?.data || []).find((p) => p.id === prise2);
check('TP-10', 'Correction persistée, prise non dupliquée',
  !!corrigee && corrigee.ta === '11/6' && (r.data?.data || []).filter((p) => p.id === prise2).length === 1,
  `ta=${corrigee?.ta} heure=${corrigee?.measured_at} total=${(r.data?.data || []).length}`);

r = await q('GET', `/traitements/${dossierId}`);
check('TP-11', 'Dossier aligné sur la prise la plus récente', r.data?.data?.ta === '11/6',
  `dossier.ta=${r.data?.data?.ta} (prise la plus récente = ${corrigee?.ta})`);

// 5. Une prise ne peut pas être réécrite via un autre dossier
r = await q('PUT', `/traitements/${dossierId + 999}/signes-vitaux/${prise2}`,
  { ta: '9/9', measured_at: heureCorrigee });
check('TP-12', 'Prise protégée : autre dossier refusé', r.status === 404, `status=${r.status}`);

// 6. Enregistrer le plan ne doit pas créer de prise supplémentaire
r = await q('PUT', `/traitements/${dossierId}`, {
  nom: 'QA',
  prenom: 'Plan' + TS,
  statut: 'traitement_continue',
  traitements: [
    { medicament: 'Paracétamol 500', date: jour, qte: 1, heure_prise: '08:00' },
    { medicament: 'Amoxicilline 500', date: jour, qte: 2, heure_prise: '20:00' },
  ],
});
const apresPlan = await q('GET', `/traitements/${dossierId}/signes-vitaux`);
check('TP-13', 'Enregistrement du plan : aucune prise ajoutée',
  r.status === 200 && (apresPlan.data?.data || []).length === 3,
  `plan status=${r.status} traitements=${r.data?.data?.traitements?.length} prises=${(apresPlan.data?.data || []).length}`);

// 7. Suppression d'une prise
r = await q('DELETE', `/traitements/${dossierId}/signes-vitaux/${prise1}`);
check('TP-14', 'Suppression d’une prise', r.status === 200, `status=${r.status}`);

r = await q('GET', `/traitements/${dossierId}/signes-vitaux`);
check('TP-15', 'Prise supprimée absente de l’historique',
  !(r.data?.data || []).some((p) => p.id === prise1),
  `${(r.data?.data || []).length} prise(s) restante(s)`);

// 8. Nettoyage
r = await q('DELETE', `/traitements/${dossierId}`);
info('TP-16', 'Nettoyage du dossier de test', `status=${r.status} (dossier ${dossierId})`);

report('Plan de traitement');