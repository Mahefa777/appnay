// Utilitaire pour convertir les statuts en français

// Statuts de consultation
export const getStatusLabel = (status) => {
  switch (status) {
    case 'completed': return 'Complétée';
    case 'pending': return 'En attente';
    case 'cancelled': return 'Annulée';
    case 'paye': return 'Payée';
    case 'impaye': return 'Impayée';
    case 'non_paye': return 'Impayée';
    default: return status || 'Non défini';
  }
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'completed': return 'bg-green-100 text-green-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    case 'paye': return 'bg-green-100 text-green-800';
    case 'impaye': return 'bg-red-100 text-red-800';
    case 'non_paye': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

// Statuts de paiement
export const getPaymentStatusLabel = (status) => {
  switch (status) {
    case 'paye': return 'Payée';
    case 'pending': return 'En attente';
    case 'impaye': return 'Impayée';
    case 'non_paye': return 'Impayée';
    default: return status || 'Non défini';
  }
};

export const getPaymentStatusColor = (status) => {
  switch (status) {
    case 'paye': return 'bg-green-100 text-green-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'impaye': return 'bg-red-100 text-red-800';
    case 'non_paye': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

// Options pour les sélecteurs
export const CONSULTATION_STATUS_OPTIONS = [
  { value: '', label: 'Tous les statuts' },
  { value: 'completed', label: 'Complétées' },
  { value: 'pending', label: 'En attente' },
  { value: 'cancelled', label: 'Annulées' }
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: '', label: 'Tous les paiements' },
  { value: 'paye', label: 'Payées' },
  { value: 'pending', label: 'En attente' },
  { value: 'impaye', label: 'Impayées' },
  { value: 'non_paye', label: 'Impayées' }
];
