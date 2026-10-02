/**
 * Conversions entre un dossier de traitement (API) et le modèle « plan »
 * affiché par TraitementPlanView (jours × médicaments × prises).
 *
 * Partagé par la page Registre et la page Plan de traitement.
 */

/** Date du jour au format attendu par les champs <input type="date">. */
export function dateDuJour() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Reconstitue les jours du plan depuis les lignes `traitements` du dossier.
 * Gère le schéma historique (date/qte uniques) comme les colonnes
 * date_1..date_5 / dose_1..dose_5 utilisées par le formulaire.
 */
export function construireJoursDepuisTraitements(traitements = []) {
  const joursMap = {};

  const ensureJour = (dateStr) => {
    if (!joursMap[dateStr]) {
      joursMap[dateStr] = {
        id: `jour-${Object.keys(joursMap).length + 1}`,
        numero: Object.keys(joursMap).length + 1,
        date: dateStr,
        medicaments: [],
      };
    }
    return joursMap[dateStr];
  };

  traitements.forEach((t, idx) => {
    const administrations = [];

    for (let i = 1; i <= 5; i += 1) {
      const dateField = t[`date_${i}`];
      const doseField = t[`dose_${i}`];
      if (dateField || (doseField !== undefined && doseField !== null && doseField !== '')) {
        administrations.push({
          id: `adm-${t.id || idx}-${i}`,
          date: dateField ? String(dateField).split('T')[0] : null,
          dose: doseField != null && doseField !== '' ? String(doseField) : '',
          heure: t.heure_prise || '',
          index: i - 1,
        });
      }
    }

    // Dossier ancien : une seule prise portée par `date` / `qte`.
    if (administrations.length === 0 && (t.qte != null || t.heure_prise)) {
      administrations.push({
        id: `adm-${t.id || idx}-fallback`,
        date: t.date ? String(t.date).split('T')[0] : dateDuJour(),
        dose: t.qte != null ? String(t.qte) : '',
        heure: t.heure_prise || '',
        index: 0,
      });
    }

    administrations.forEach((adm) => {
      const jour = ensureJour(adm.date || dateDuJour());
      let med = jour.medicaments.find((m) => m.nom === (t.medicament || ''));
      if (!med) {
        med = { id: `med-${t.id || idx}`, nom: t.medicament || 'Médicament', administrations: [] };
        jour.medicaments.push(med);
      }
      med.administrations[adm.index] = { id: adm.id, heure: adm.heure || '', dose: adm.dose || '' };
    });
  });

  return Object.values(joursMap).sort((a, b) => a.date.localeCompare(b.date));
}

/** Transforme un dossier API en { patient, jours } pour TraitementPlanView. */
export function construirePlanDepuisDossier(dossier) {
  const jours = construireJoursDepuisTraitements(dossier?.traitements || []);

  return {
    patient: {
      id: dossier?.id,
      patient_id: dossier?.patient_id || null,
      nom: dossier?.nom,
      prenom: dossier?.prenom,
      age: dossier?.age,
      sexe: dossier?.sexe,
      adresse: dossier?.adresse,
      profession: dossier?.profession,
      telephone: dossier?.telephone,
      ta: dossier?.ta,
      temperature: dossier?.temperature,
      spo2: dossier?.spo2,
      fc: dossier?.fc,
      glycemie: dossier?.glycemie,
      statut: dossier?.statut,
    },
    jours: jours.length > 0 ? jours : [{ id: 'jour-1', numero: 1, date: dateDuJour(), medicaments: [] }],
  };
}
/**
 * Aplatit le plan en lignes `traitements` pour PUT /traitements/{id}.
 * En ambulatoire le formulaire impose trois prises (matin / midi / soir) :
 * elles sont donc toujours envoyées pour préserver les colonnes du dossier.
 */
export function serialiserPlanPourApi(plan) {
  const patient = plan.patient || {};
  const lignes = [];
  const estHospitalise = patient.statut === 'hospitalise';

  (plan.jours || []).forEach((jour) => {
    (jour.medicaments || []).forEach((med) => {
      const nomMed = (med.nom || '').trim();
      if (!nomMed) return;

      const base = {
        medicament: nomMed,
        date: jour.date,
        type_traitement: 'normal',
        nbr_jours: med.nbr_jours ?? 1,
      };

      if (!estHospitalise) {
        for (let i = 0; i < 3; i += 1) {
          const adm = med.administrations?.[i];
          const dose = adm && adm.dose !== undefined && adm.dose !== null ? String(adm.dose).trim() : '';
          lignes.push({ ...base, qte: dose !== '' ? parseInt(dose, 10) || null : null, heure_prise: adm?.heure || null });
        }
      } else if (Array.isArray(med.administrations) && med.administrations.length > 0) {
        med.administrations.forEach((adm) => {
          const dose = adm.dose !== undefined && adm.dose !== null ? String(adm.dose).trim() : '';
          lignes.push({ ...base, qte: dose !== '' ? parseInt(dose, 10) || null : null, heure_prise: adm.heure || null });
        });
      } else {
        lignes.push({ ...base, qte: null, heure_prise: null });
      }
    });
  });

  // Les constantes (ta, température, SpO2, FC, glycémie) sont volontairement
  // absentes du payload : elles sont gérées par l'onglet « Suivi Clinique ».
  // Les renvoyer ici ferait créer une nouvelle prise horodatée à chaque
  // enregistrement du plan, et écraserait la dernière mesure du dossier.
  return {
    patient_id: patient.patient_id || null,
    nom: patient.nom || '',
    prenom: patient.prenom || '',
    age: patient.age || '',
    sexe: patient.sexe || '',
    adresse: patient.adresse || '',
    profession: patient.profession || '',
    telephone: patient.telephone || '',
    statut: patient.statut || '',
    traitements: lignes,
  };
}

/**
 * Contrôle le stock avant enregistrement du plan : une rupture bloque
 * l'enregistrement et est signalée à l'utilisateur.
 */
export function verifierStockDuPlan(plan) {
  const alertes = [];

  (plan.jours || []).forEach((jour) => {
    (jour.medicaments || []).forEach((med) => {
      const fiche = med._medicineData;
      if (!fiche) return;

      const stock = fiche.quantite ?? fiche.stock_quantity;
      if (stock === undefined || stock === null) return;

      if (stock <= 0) {
        alertes.push(`« ${med.nom} » est en rupture de stock`);
        return;
      }

      const seuil = fiche.seuil_alerte ?? fiche.min_stock_level ?? 0;
      if (seuil > 0 && stock <= seuil) {
        alertes.push(`« ${med.nom} » a un stock faible (${stock} restant, seuil : ${seuil})`);
      }
    });
  });

  return alertes;
}