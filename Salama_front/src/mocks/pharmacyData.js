// Données mock pour le développement du module pharmacie
export const mockPharmacies = [
  {
    id: 1,
    nom: 'Pharmacie Centrale Salama',
    description: 'Pharmacie principale du centre médical',
    pharmacien_id: 1,
    pharmacien_nom: 'Dr. Rakoto Jean',
    telephone: '+261 20 22 123 45',
    email: 'pharmacie@salama.mg',
    adresse: 'Lot IV Q 50 Antananarivo',
    heures_ouverture: {
      Lundi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Mardi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Mercredi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Jeudi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Vendredi: { ouvert: true, ouverture: '08:00', fermeture: '18:00' },
      Samedi: { ouvert: true, ouverture: '08:00', fermeture: '12:00' },
      Dimanche: { ouvert: false, ouverture: '08:00', fermeture: '12:00' }
    },
    actif: true,
    est_ouvert: true,
    nb_medicaments: 150,
    valeur_stock: 2500000,
    medicaments_stock_critique: 5,
    medicaments_rupture: 2,
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-05-09T14:20:00Z'
  },
  {
    id: 2,
    nom: 'Pharmacie Annexe Itaosy',
    description: 'Pharmacie secondaire pour le service externe',
    pharmacien_id: 2,
    pharmacien_nom: 'Dr. Rabe Marie',
    telephone: '+261 20 23 456 78',
    email: 'pharmacie.itaosy@salama.mg',
    adresse: 'Itaosy, Antananarivo',
    heures_ouverture: {
      Lundi: { ouvert: true, ouverture: '07:00', fermeture: '19:00' },
      Mardi: { ouvert: true, ouverture: '07:00', fermeture: '19:00' },
      Mercredi: { ouvert: true, ouverture: '07:00', fermeture: '19:00' },
      Jeudi: { ouvert: true, ouverture: '07:00', fermeture: '19:00' },
      Vendredi: { ouvert: true, ouverture: '07:00', fermeture: '19:00' },
      Samedi: { ouvert: true, ouverture: '08:00', fermeture: '14:00' },
      Dimanche: { ouvert: false, ouverture: '08:00', fermeture: '12:00' }
    },
    actif: true,
    est_ouvert: true,
    nb_medicaments: 85,
    valeur_stock: 1200000,
    medicaments_stock_critique: 3,
    medicaments_rupture: 1,
    created_at: '2024-02-01T09:15:00Z',
    updated_at: '2024-05-09T11:45:00Z'
  }
];

export const mockPharmaciens = [
  {
    id: 1,
    first_name: 'Jean',
    last_name: 'Rakoto',
    email: 'jean.rakoto@salama.mg',
    phone: '+261 34 12 345 67',
    role: 'pharmacien',
    status: 'actif',
    specialization: 'Pharmacien hospitalier',
    full_name: 'Jean Rakoto'
  },
  {
    id: 2,
    first_name: 'Marie',
    last_name: 'Rabe',
    email: 'marie.rabe@salama.mg',
    phone: '+261 34 23 456 78',
    role: 'pharmacien',
    status: 'actif',
    specialization: 'Pharmacien clinique',
    full_name: 'Marie Rabe'
  },
  {
    id: 3,
    first_name: 'Paul',
    last_name: 'Razafy',
    email: 'paul.razafy@salama.mg',
    phone: '+261 34 34 567 89',
    role: 'pharmacien',
    status: 'actif',
    specialization: 'Pharmacien communautaire',
    full_name: 'Paul Razafy'
  }
];

export const mockMedicines = [
  {
    id: 1,
    name: 'Paracétamol 500mg',
    generic_name: 'Acétaminophène',
    category: 'Antalgique',
    description: 'Antalgique et antipyrétique',
    dosage_form: 'Comprimé',
    strength: '500mg',
    price: 250,
    stock_quantity: 150,
    min_stock_level: 20,
    manufacturer: 'Laboratoire Madagascar',
    batch_number: 'PAR2024001',
    expiry_date: '2025-12-31',
    pharmacy_id: 1,
    requires_prescription: false,
    is_active: true,
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-05-09T14:20:00Z'
  },
  {
    id: 2,
    name: 'Amoxicilline 1g',
    generic_name: 'Amoxicilline',
    category: 'Antibiotique',
    description: 'Antibiotique à large spectre',
    dosage_form: 'Gélule',
    strength: '1g',
    price: 1200,
    stock_quantity: 8,
    min_stock_level: 15,
    manufacturer: 'Labopharma',
    batch_number: 'AMX2024002',
    expiry_date: '2024-08-15',
    pharmacy_id: 1,
    requires_prescription: true,
    is_active: true,
    created_at: '2024-01-20T11:00:00Z',
    updated_at: '2024-05-09T09:30:00Z'
  },
  {
    id: 3,
    name: 'Ibuprofène 400mg',
    generic_name: 'Ibuprofène',
    category: 'Anti-inflammatoire',
    description: 'AINS pour douleurs et inflammations',
    dosage_form: 'Comprimé',
    strength: '400mg',
    price: 450,
    stock_quantity: 75,
    min_stock_level: 25,
    manufacturer: 'PharmaMad',
    batch_number: 'IBU2024003',
    expiry_date: '2025-06-30',
    pharmacy_id: 2,
    requires_prescription: false,
    is_active: true,
    created_at: '2024-02-01T14:15:00Z',
    updated_at: '2024-05-09T12:45:00Z'
  },
  {
    id: 4,
    name: 'Vitamine C 500mg',
    generic_name: 'Acide ascorbique',
    category: 'Vitamine',
    description: 'Supplément vitaminique',
    dosage_form: 'Comprimé',
    strength: '500mg',
    price: 180,
    stock_quantity: 0,
    min_stock_level: 30,
    manufacturer: 'NutriLab',
    batch_number: 'VIT2024004',
    expiry_date: '2024-07-20',
    pharmacy_id: 1,
    requires_prescription: false,
    is_active: true,
    created_at: '2024-01-25T16:20:00Z',
    updated_at: '2024-05-09T10:15:00Z'
  }
];

export const mockCategories = [
  'Antalgique',
  'Antibiotique',
  'Anti-inflammatoire',
  'Vitamine',
  'Antihypertenseur',
  'Diabétique',
  'Cardiovasculaire',
  'Dermatologique'
];

export const mockStockAlerts = {
  low_stock: mockMedicines.filter(m => m.stock_quantity <= m.min_stock_level && m.stock_quantity > 0),
  out_of_stock: mockMedicines.filter(m => m.stock_quantity === 0),
  expiring_soon: mockMedicines.filter(m => {
    if (!m.expiry_date) return false;
    const expiryDate = new Date(m.expiry_date);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiryDate <= thirtyDaysFromNow && expiryDate > new Date();
  }),
  expired: mockMedicines.filter(m => {
    if (!m.expiry_date) return false;
    return new Date(m.expiry_date) < new Date();
  }),
  summary: {
    low_stock_count: mockMedicines.filter(m => m.stock_quantity <= m.min_stock_level && m.stock_quantity > 0).length,
    out_of_stock_count: mockMedicines.filter(m => m.stock_quantity === 0).length,
    expiring_soon_count: mockMedicines.filter(m => {
      if (!m.expiry_date) return false;
      const expiryDate = new Date(m.expiry_date);
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      return expiryDate <= thirtyDaysFromNow && expiryDate > new Date();
    }).length,
    expired_count: mockMedicines.filter(m => {
      if (!m.expiry_date) return false;
      return new Date(m.expiry_date) < new Date();
    }).length
  }
};
