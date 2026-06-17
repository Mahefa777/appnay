import PERIODES from '../config/periodes.config.js';

function enMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function classerParPeriode(heure) {
  if (!heure) return null;
  const h = enMinutes(heure);

  for (const p of PERIODES) {
    const d = enMinutes(p.debut);
    const f = enMinutes(p.fin);

    if (d <= f) {
      if (h >= d && h <= f) return p.nom;
    } else {
      if (h >= d || h <= f) return p.nom;
    }
  }

  return PERIODES[0].nom;
}

export function getPeriodesTriees() {
  return [...PERIODES].sort((a, b) => a.ordre - b.ordre);
}

export function ajouterJourSuivant(jourPrecedent) {
  const dateSuivante = new Date(jourPrecedent.date);
  dateSuivante.setDate(dateSuivante.getDate() + 1);

  return {
    id: `jour-${jourPrecedent.numero + 1}`,
    numero: jourPrecedent.numero + 1,
    date: dateSuivante.toISOString().split('T')[0],
    medicaments: (jourPrecedent.medicaments || []).map((med) => ({
      id: `${med.id}-copie`,
      nom: med.nom,
      administrations: [],
    })),
  };
}

export function genererId(base = 'adm') {
  return `${base}-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
}

export function getHeureCourante() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function getDateDuJour() {
  return new Date().toISOString().split('T')[0];
}

export function formatDateFr(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

export function grouperAdministrationsParPeriode(administrations) {
  const groupes = {};

  for (const adm of administrations) {
    if (!adm.heure) continue;
    const periode = classerParPeriode(adm.heure);
    if (!groupes[periode]) groupes[periode] = [];
    groupes[periode].push(adm);
  }

  for (const periode of Object.keys(groupes)) {
    groupes[periode].sort((a, b) => {
      if (a.heure < b.heure) return -1;
      if (a.heure > b.heure) return 1;
      return 0;
    });
  }

  return groupes;
}

export function getOrdrePeriode(nom) {
  const p = PERIODES.find((x) => x.nom === nom);
  return p ? p.ordre : 99;
}
