import { useAuth } from '../contexts/AuthContext';

export function usePermissions() {
  const { user, hasPermission, hasRole, isAdmin, isMedecin, isInfirmier, isSecretaire, isLaborantin } = useAuth();

  // Permissions pour les consultations
  const canAccessConsultations = () => {
    return hasPermission('consultations.view') || isAdmin() || isMedecin() || isInfirmier() || isSecretaire();
  };

  const canCreateConsultations = () => {
    return hasPermission('consultations.create') || isAdmin() || isMedecin();
  };

  const canEditConsultations = () => {
    return hasPermission('consultations.edit') || isAdmin() || isMedecin();
  };

  const canDeleteConsultations = () => {
    return hasPermission('consultations.delete') || isAdmin();
  };

  // Permissions pour les patients
  const canAccessPatients = () => {
    return hasPermission('patients.view') || isAdmin() || isMedecin() || isInfirmier() || isSecretaire() || isLaborantin();
  };

  const canCreatePatients = () => {
    return hasPermission('patients.create') || isAdmin() || isSecretaire();
  };

  const canEditPatients = () => {
    return hasPermission('patients.edit') || isAdmin() || isSecretaire();
  };

  const canDeletePatients = () => {
    return hasPermission('patients.delete') || isAdmin();
  };

  // Permissions pour les analyses
  const canAccessAnalyses = () => {
    return hasPermission('analyses.view') || isAdmin() || isMedecin() || isInfirmier() || isSecretaire() || isLaborantin();
  };

  const canCreateAnalyses = () => {
    return hasPermission('analyses.create') || isAdmin() || isMedecin() || isLaborantin();
  };

  const canEditAnalyses = () => {
    return hasPermission('analyses.edit') || isAdmin() || isMedecin() || isLaborantin();
  };

  const canDeleteAnalyses = () => {
    return hasPermission('analyses.delete') || isAdmin();
  };

  // Permissions pour les traitements
  const canAccessTraitements = () => {
    return hasPermission('traitements.view') || isAdmin() || isMedecin() || isInfirmier() || isSecretaire();
  };

  const canCreateTraitements = () => {
    return hasPermission('traitements.create') || isAdmin() || isMedecin() || isInfirmier();
  };

  const canEditTraitements = () => {
    return hasPermission('traitements.edit') || isAdmin() || isMedecin() || isInfirmier();
  };

  const canDeleteTraitements = () => {
    return hasPermission('traitements.delete') || isAdmin();
  };

  // Permissions pour les médicaments
  const canAccessMedicaments = () => {
    return hasPermission('medicaments.view') || isAdmin() || isMedecin() || isInfirmier() || isSecretaire() || isLaborantin();
  };

  const canCreateMedicaments = () => {
    return hasPermission('medicaments.create') || isAdmin() || isSecretaire();
  };

  const canEditMedicaments = () => {
    return hasPermission('medicaments.edit') || isAdmin() || isSecretaire();
  };

  const canDeleteMedicaments = () => {
    return hasPermission('medicaments.delete') || isAdmin();
  };

  // Permissions pour les rendez-vous
  const canAccessRDV = () => {
    return hasPermission('rdv.view') || isAdmin() || isMedecin() || isInfirmier() || isSecretaire();
  };

  const canCreateRDV = () => {
    return hasPermission('rdv.create') || isAdmin() || isMedecin() || isSecretaire();
  };

  const canEditRDV = () => {
    return hasPermission('rdv.edit') || isAdmin() || isMedecin() || isSecretaire();
  };

  const canDeleteRDV = () => {
    return hasPermission('rdv.delete') || isAdmin();
  };

  // Permissions pour les utilisateurs
  const canAccessUsers = () => {
    return hasPermission('users.view') || isAdmin();
  };

  const canCreateUsers = () => {
    return hasPermission('users.create') || isAdmin();
  };

  const canEditUsers = () => {
    return hasPermission('users.edit') || isAdmin();
  };

  const canDeleteUsers = () => {
    return hasPermission('users.delete') || isAdmin();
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
    canAccessUsers,
    canCreateUsers,
    canEditUsers,
    canDeleteUsers,
    
    // Rôles
    isAdmin,
    isMedecin,
    isInfirmier,
    isSecretaire,
    isLaborantin,
    
    // Utilisateur connecté
    user
  };
}
