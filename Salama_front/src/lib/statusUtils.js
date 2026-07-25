// Utilitaire pour convertir les statuts en français

// Type de consultation
export const getTypeConsultationLabel = (type) => {
  const labels = {
    consultation_generale: 'Consultation générale',
    generale: 'Consultation générale',
    hospitalise: 'Hospitalisé',
    traitement_continue: 'Traitement continue',
    echographie: 'Échographie',
    analyses: 'Analyses',
    planification_familiale: 'Planification familiale',
    consultation_prenatale: 'Consultation prénatale',
  };
  return labels[type] || type || 'Non spécifié';
};

// Statut de paiement
export const getPaymentStatusLabel = (status) => {
  switch (status) {
    case 'paye': return 'Payé';
    case 'pending': return 'En attente';
    case 'partiel': return 'Partiel';
    case 'impaye': return 'Impayé';
    case 'non_paye': return 'Impayé';
    default: return status || 'Non défini';
  }
};

export const getPaymentStatusColor = (status) => {
  switch (status) {
    case 'paye': return 'bg-green-100 text-green-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'partiel': return 'bg-yellow-100 text-yellow-800';
    case 'impaye': return 'bg-red-100 text-red-800';
    case 'non_paye': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

// Statut d'analyse
export const getAnalyseStatutLabel = (statut) => {
  switch (statut) {
    case 'en attente': return 'En attente';
    case 'termine': return 'Terminé';
    case 'fait': return 'Fait';
    default: return statut || 'Non défini';
  }
};

export const getAnalyseStatutColor = (statut) => {
  switch (statut) {
    case 'termine':
    case 'fait':
      return 'bg-green-100 text-green-700';
    case 'en attente':
      return 'bg-yellow-100 text-yellow-700';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

// Statut de consultation (général)
export const getConsultationStatutLabel = (statut) => {
  switch (statut) {
    case 'completed': return 'Complétée';
    case 'pending': return 'En attente';
    case 'cancelled': return 'Annulée';
    case 'en_cours': return 'En cours';
    case 'terminee':
    case 'termine': return 'Terminée';
    case 'consultation_generale':
    case 'generale': return 'Consultation générale';
    case 'hospitalise': return 'Hospitalisé';
    case 'traitement_continue': return 'Traitement continue';
    case 'echographie': return 'Échographie';
    case 'analyses': return 'Analyses';
    case 'planification_familiale': return 'Planification familiale';
    case 'consultation_prenatale': return 'Consultation prénatale';
    default: return statut || 'Non défini';
  }
};

export const getConsultationStatutColor = (statut) => {
  switch (statut) {
    case 'completed':
    case 'terminee':
    case 'termine':
      return 'bg-green-100 text-green-800';
    case 'pending':
    case 'en_cours':
      return 'bg-yellow-100 text-yellow-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    case 'consultation_generale':
    case 'generale':
    case 'hospitalise':
    case 'traitement_continue':
    case 'echographie':
    case 'analyses':
    case 'planification_familiale':
    case 'consultation_prenatale':
      return 'bg-teal-100 text-teal-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

// Sexe
export const getSexeLabel = (sexe) => {
  switch (sexe) {
    case 'M': return 'Masculin';
    case 'F': return 'Féminin';
    default: return sexe || 'Non spécifié';
  }
};

// Statut de rendez-vous
export const getRdvStatutLabel = (status) => {
  switch (status) {
    case 'scheduled': return 'Planifié';
    case 'confirmed': return 'Confirmé';
    case 'completed': return 'Effectué';
    case 'cancelled': return 'Annulé';
    case 'no-show': return 'Absent';
    default: return status || 'Non défini';
  }
};

export const getRdvStatutColor = (status) => {
  switch (status) {
    case 'scheduled': return 'bg-blue-100 text-blue-800';
    case 'confirmed': return 'bg-green-100 text-green-800';
    case 'completed': return 'bg-gray-100 text-gray-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    case 'no-show': return 'bg-orange-100 text-orange-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

// Options pour les sélecteurs
export const CONSULTATION_TYPE_OPTIONS = [
  { value: '', label: 'Tous les types' },
  { value: 'consultation_generale', label: 'Consultation générale' },
  { value: 'generale', label: 'Consultation générale' },
  { value: 'hospitalise', label: 'Hospitalisé' },
  { value: 'traitement_continue', label: 'Traitement continue' },
  { value: 'echographie', label: 'Échographie' },
  { value: 'analyses', label: 'Analyses' },
  { value: 'planification_familiale', label: 'Planification familiale' },
  { value: 'consultation_prenatale', label: 'Consultation prénatale' },
];

export const CONSULTATION_STATUS_OPTIONS = [
  { value: '', label: 'Tous les statuts' },
  { value: 'completed', label: 'Complétée' },
  { value: 'pending', label: 'En attente' },
  { value: 'cancelled', label: 'Annulée' },
  { value: 'en_cours', label: 'En cours' },
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: '', label: 'Tous les paiements' },
  { value: 'paye', label: 'Payé' },
  { value: 'pending', label: 'En attente' },
  { value: 'impaye', label: 'Impayé' },
  { value: 'non_paye', label: 'Impayé' },
];

// Aliases rétrocompatibles
export const getStatusLabel = getConsultationStatutLabel;
export const getStatusColor = getConsultationStatutColor;
