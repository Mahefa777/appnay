import { usePersonnel } from '../contexts/PersonnelContext.jsx';

export function usePermissions() {
  const { personnel, hasPermission, hasRole, isAdmin, isMedecin, isInfirmier, isSecretaire, isLaborantin } = usePersonnel();

  // Safe wrappers that handle null/undefined
  const safeHasPermission = (permission) => {
    if (!hasPermission || typeof hasPermission !== 'function') return false;
    try {
      return hasPermission(permission);
    } catch {
      return false;
    }
  };

  const safeHasRole = (role) => {
    if (!hasRole || typeof hasRole !== 'function') return false;
    try {
      return hasRole(role);
    } catch {
      return false;
    }
  };

  const safeIsAdmin = () => {
    if (!isAdmin || typeof isAdmin !== 'function') return false;
    try {
      return isAdmin();
    } catch {
      return false;
    }
  };

  const safeIsMedecin = () => {
    if (!isMedecin || typeof isMedecin !== 'function') return false;
    try {
      return isMedecin();
    } catch {
      return false;
    }
  };

  const safeIsInfirmier = () => {
    if (!isInfirmier || typeof isInfirmier !== 'function') return false;
    try {
      return isInfirmier();
    } catch {
      return false;
    }
  };

  const safeIsSecretaire = () => {
    if (!isSecretaire || typeof isSecretaire !== 'function') return false;
    try {
      return isSecretaire();
    } catch {
      return false;
    }
  };

  const safeIsLaborantin = () => {
    if (!isLaborantin || typeof isLaborantin !== 'function') return false;
    try {
      return isLaborantin();
    } catch {
      return false;
    }
  };

  // Permissions pour les consultations
  const canAccessConsultations = () => {
    return safeHasPermission('consultations.view') || safeIsAdmin() || safeIsMedecin() || safeIsInfirmier() || safeIsSecretaire();
  };

  const canCreateConsultations = () => {
    return safeHasPermission('consultations.create') || safeIsAdmin() || safeIsMedecin();
  };

  const canEditConsultations = () => {
    return safeHasPermission('consultations.edit') || safeIsAdmin() || safeIsMedecin();
  };

  const canDeleteConsultations = () => {
    return safeHasPermission('consultations.delete') || safeIsAdmin();
  };

  // Permissions pour les patients
  const canAccessPatients = () => {
    return safeHasPermission('patients.view') || safeIsAdmin() || safeIsMedecin() || safeIsInfirmier() || safeIsSecretaire() || safeIsLaborantin();
  };

  const canCreatePatients = () => {
    return safeHasPermission('patients.create') || safeIsAdmin() || safeIsSecretaire();
  };

  const canEditPatients = () => {
    return safeHasPermission('patients.edit') || safeIsAdmin() || safeIsSecretaire();
  };

  const canDeletePatients = () => {
    return safeHasPermission('patients.delete') || safeIsAdmin();
  };

  // Permissions pour les analyses
  const canAccessAnalyses = () => {
    return safeHasPermission('analyses.view') || safeIsAdmin() || safeIsMedecin() || safeIsInfirmier() || safeIsSecretaire() || safeIsLaborantin();
  };

  const canCreateAnalyses = () => {
    return safeHasPermission('analyses.create') || safeIsAdmin() || safeIsMedecin() || safeIsLaborantin();
  };

  const canEditAnalyses = () => {
    return safeHasPermission('analyses.edit') || safeIsAdmin() || safeIsMedecin() || safeIsLaborantin();
  };

  const canDeleteAnalyses = () => {
    return safeHasPermission('analyses.delete') || safeIsAdmin();
  };

  // Permissions pour les traitements
  const canAccessTraitements = () => {
    return safeHasPermission('traitements.view') || safeIsAdmin() || safeIsMedecin() || safeIsInfirmier() || safeIsSecretaire();
  };

  const canCreateTraitements = () => {
    return safeHasPermission('traitements.create') || safeIsAdmin() || safeIsMedecin() || safeIsInfirmier();
  };

  const canEditTraitements = () => {
    return safeHasPermission('traitements.edit') || safeIsAdmin() || safeIsMedecin() || safeIsInfirmier();
  };

  const canDeleteTraitements = () => {
    return safeHasPermission('traitements.delete') || safeIsAdmin();
  };

  // Permissions pour les médicaments
  const canAccessMedicaments = () => {
    return safeHasPermission('medicaments.view') || safeIsAdmin() || safeIsMedecin() || safeIsInfirmier() || safeIsSecretaire() || safeIsLaborantin();
  };

  const canCreateMedicaments = () => {
    return safeHasPermission('medicaments.create') || safeIsAdmin() || safeIsSecretaire();
  };

  const canEditMedicaments = () => {
    return safeHasPermission('medicaments.edit') || safeIsAdmin() || safeIsSecretaire();
  };

  const canDeleteMedicaments = () => {
    return safeHasPermission('medicaments.delete') || safeIsAdmin();
  };

  // Permissions pour les rendez-vous
  const canAccessRDV = () => {
    return safeHasPermission('rdv.view') || safeIsAdmin() || safeIsMedecin() || safeIsInfirmier() || safeIsSecretaire();
  };

  const canCreateRDV = () => {
    return safeHasPermission('rdv.create') || safeIsAdmin() || safeIsMedecin() || safeIsSecretaire();
  };

  const canEditRDV = () => {
    return safeHasPermission('rdv.edit') || safeIsAdmin() || safeIsMedecin() || safeIsSecretaire();
  };

  const canDeleteRDV = () => {
    return safeHasPermission('rdv.delete') || safeIsAdmin();
  };

  // Permissions pour les utilisateurs
  const canAccessPersonnels = () => {
    return safeHasPermission('personnels.view') || safeIsAdmin();
  };

  const canCreatePersonnels = () => {
    return safeHasPermission('personnels.create') || safeIsAdmin();
  };

  const canEditPersonnels = () => {
    return safeHasPermission('personnels.edit') || safeIsAdmin();
  };

  const canDeletePersonnels = () => {
    return safeHasPermission('personnels.delete') || safeIsAdmin();
  };

  // Permissions financières (stricte confidentialité des tarifs)
  const isGerant = () => safeHasRole('gerant');
  const isCaissier = () => safeHasRole('caissier');

  const canViewPrices = () => {
    return safeIsAdmin() || isGerant() || isCaissier() || safeHasPermission('billing.view_prices');
  };

  const canManageCatalog = () => {
    return safeIsAdmin() || isGerant() || safeHasPermission('billing.manage_catalog');
  };

  const canManageInvoices = () => {
    return safeIsAdmin() || isGerant() || isCaissier() || safeHasPermission('billing.manage_invoices');
  };

  const canVoidTransactions = () => {
    return safeIsAdmin() || isGerant() || safeHasPermission('billing.void');
  };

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

    // Médicaments
    canAccessMedicaments,
    canCreateMedicaments,
    canEditMedicaments,
    canDeleteMedicaments,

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

    // Finances & Tarification
    canViewPrices,
    canManageCatalog,
    canManageInvoices,
    canVoidTransactions,

    // Rôles
    isAdmin: safeIsAdmin,
    isGerant,
    isCaissier,
    isMedecin: safeIsMedecin,
    isInfirmier: safeIsInfirmier,
    isSecretaire: safeIsSecretaire,
    isLaborantin: safeIsLaborantin,

    // Utilisateur connecté
    personnel
  };
}
