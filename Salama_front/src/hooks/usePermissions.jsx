import { usePersonnel } from '../contexts/PersonnelContext.jsx';

/**
 * Matrice de permissions de l'application.
 *
 * Rôles canoniques : admin (gérant), medecin, infirmier, sagefemme, pharmacien.
 *
 * Familles :
 *  - soignant     : medecin, infirmier, sagefemme
 *  - prescripteur : medecin, sagefemme (autorisés à prescrire / valider)
 *
 * Les suppressions, la gestion du personnel et les finances restent
 * réservées au gérant (admin).
 */
export function usePermissions() {
  const {
    personnel,
    hasPermission,
    isAdmin,
    isMedecin,
    isInfirmier,
    isSageFemme,
    isPharmacien,
  } = usePersonnel();

  const safeHasPermission = (permission) => {
    if (!hasPermission || typeof hasPermission !== 'function') return false;
    try {
      return hasPermission(permission);
    } catch {
      return false;
    }
  };

  const callSafe = (fn) => {
    if (!fn || typeof fn !== 'function') return false;
    try {
      return fn();
    } catch {
      return false;
    }
  };

  const safeIsAdmin = () => callSafe(isAdmin);
  const safeIsMedecin = () => callSafe(isMedecin);
  const safeIsInfirmier = () => callSafe(isInfirmier);
  const safeIsSageFemme = () => callSafe(isSageFemme);
  const safeIsPharmacien = () => callSafe(isPharmacien);

  const safeIsSoignant = () => safeIsMedecin() || safeIsInfirmier() || safeIsSageFemme();
  const safeIsPrescripteur = () => safeIsMedecin() || safeIsSageFemme();

  // ── Consultations ────────────────────────────────────────────────────
  const canAccessConsultations = () =>
    safeHasPermission('consultations.view') || safeIsAdmin() || safeIsSoignant();

  const canCreateConsultations = () =>
    safeHasPermission('consultations.create') || safeIsAdmin() || safeIsSoignant();

  const canEditConsultations = () =>
    safeHasPermission('consultations.edit') || safeIsAdmin() || safeIsPrescripteur();

  const canDeleteConsultations = () =>
    safeHasPermission('consultations.delete') || safeIsAdmin();

  // ── Patients ─────────────────────────────────────────────────────────
  const canAccessPatients = () =>
    safeHasPermission('patients.view') || safeIsAdmin() || safeIsSoignant() || safeIsPharmacien();

  const canCreatePatients = () =>
    safeHasPermission('patients.create') || safeIsAdmin() || safeIsSoignant();

  const canEditPatients = () =>
    safeHasPermission('patients.edit') || safeIsAdmin() || safeIsSoignant();

  const canDeletePatients = () =>
    safeHasPermission('patients.delete') || safeIsAdmin();

  // ── Analyses ─────────────────────────────────────────────────────────
  const canAccessAnalyses = () =>
    safeHasPermission('analyses.view') || safeIsAdmin() || safeIsMedecin() || safeIsPharmacien();

  const canCreateAnalyses = () =>
    safeHasPermission('analyses.create') || safeIsAdmin() || safeIsMedecin() || safeIsPharmacien();

  const canEditAnalyses = () =>
    safeHasPermission('analyses.edit') || safeIsAdmin() || safeIsMedecin() || safeIsPharmacien();

  const canDeleteAnalyses = () =>
    safeHasPermission('analyses.delete') || safeIsAdmin();

  // ── Traitements ──────────────────────────────────────────────────────
  const canAccessTraitements = () =>
    safeHasPermission('traitements.view') || safeIsAdmin() || safeIsSoignant();

  const canCreateTraitements = () =>
    safeHasPermission('traitements.create') || safeIsAdmin() || safeIsPrescripteur();

  const canEditTraitements = () =>
    safeHasPermission('traitements.edit') || safeIsAdmin() || safeIsPrescripteur();

  const canDeleteTraitements = () =>
    safeHasPermission('traitements.delete') || safeIsAdmin();

  // ── Médicaments ──────────────────────────────────────────────────────
  const canAccessMedicaments = () =>
    safeHasPermission('medicaments.view') || safeIsAdmin() || safeIsSoignant() || safeIsPharmacien();

  const canCreateMedicaments = () =>
    safeHasPermission('medicaments.create') || safeIsAdmin() || safeIsPharmacien();

  const canEditMedicaments = () =>
    safeHasPermission('medicaments.edit') || safeIsAdmin() || safeIsPharmacien();

  const canDeleteMedicaments = () =>
    safeHasPermission('medicaments.delete') || safeIsAdmin();

  // ── Pharmacies ───────────────────────────────────────────────────────
  const canAccessPharmacies = () =>
    safeHasPermission('pharmacies.view') || safeIsAdmin() || safeIsPharmacien();

  const canManagePharmacies = () =>
    safeHasPermission('pharmacies.manage') || safeIsAdmin() || safeIsPharmacien();

  // ── Registres (CPN / écho / PF) ──────────────────────────────────────
  const canAccessRegistres = () =>
    safeHasPermission('registres.view') || safeIsAdmin() || safeIsPrescripteur();

  // ── Rendez-vous ──────────────────────────────────────────────────────
  const canAccessRDV = () =>
    safeHasPermission('rdv.view') || safeIsAdmin() || safeIsSoignant();

  const canCreateRDV = () =>
    safeHasPermission('rdv.create') || safeIsAdmin() || safeIsSoignant();

  const canEditRDV = () =>
    safeHasPermission('rdv.edit') || safeIsAdmin() || safeIsSoignant();

  const canDeleteRDV = () =>
    safeHasPermission('rdv.delete') || safeIsAdmin();

  // ── Utilisateurs (réservé au gérant) ────────────────────────────────
  const canAccessPersonnels = () =>
    safeHasPermission('personnels.view') || safeIsAdmin();

  const canCreatePersonnels = () =>
    safeHasPermission('personnels.create') || safeIsAdmin();

  const canEditPersonnels = () =>
    safeHasPermission('personnels.edit') || safeIsAdmin();

  const canDeletePersonnels = () =>
    safeHasPermission('personnels.delete') || safeIsAdmin();

  // ── Finances & tarification ──────────────────────────────────────────
  const canViewPrices = () =>
    safeIsAdmin() || safeHasPermission('billing.view_prices');

  const canManageCatalog = () =>
    safeIsAdmin() || safeHasPermission('billing.manage_catalog');

  const canManageInvoices = () =>
    safeIsAdmin() || safeHasPermission('billing.manage_invoices');

  const canVoidTransactions = () =>
    safeIsAdmin() || safeHasPermission('billing.void');

  return {
    // Consultations
    canAccessConsultations,
    canCreateConsultations,
    canEditConsultations,
    canDeleteConsultations,

    // Patients
    canAccessPatients,
    canCreatePatients,
    canEditPatients,
    canDeletePatients,

    // Analyses
    canAccessAnalyses,
    canCreateAnalyses,
    canEditAnalyses,
    canDeleteAnalyses,

    // Traitements
    canAccessTraitements,
    canCreateTraitements,
    canEditTraitements,
    canDeleteTraitements,

    // Médicaments & pharmacies
    canAccessMedicaments,
    canCreateMedicaments,
    canEditMedicaments,
    canDeleteMedicaments,
    canAccessPharmacies,
    canManagePharmacies,

    // Registres
    canAccessRegistres,

    // Rendez-vous
    canAccessRDV,
    canCreateRDV,
    canEditRDV,
    canDeleteRDV,

    // Utilisateurs
    canAccessPersonnels,
    canCreatePersonnels,
    canEditPersonnels,
    canDeletePersonnels,

    // Finances & tarification
    canViewPrices,
    canManageCatalog,
    canManageInvoices,
    canVoidTransactions,

    // Rôles
    isAdmin: safeIsAdmin,
    isMedecin: safeIsMedecin,
    isInfirmier: safeIsInfirmier,
    isSageFemme: safeIsSageFemme,
    isPharmacien: safeIsPharmacien,
    isSoignant: safeIsSoignant,
    isPrescripteur: safeIsPrescripteur,

    // Utilisateur connecté
    personnel
  };
}