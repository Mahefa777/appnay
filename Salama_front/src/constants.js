export const MOCK_USER = {
  id: '1',
  name: 'Dr. Mahefa',
  email: 'diarymahefa605@gmail.com',
  role: 'admin',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mahefa'
};

export const MOCK_EMPLOYEES = [
  {
    id: 'E001',
    name: 'Dr. Mahefa',
    role: 'admin',
    phone: '+261 34 00 000 00',
    email: 'diarymahefa605@gmail.com',
    schedule: 'Lun - Ven: 08h - 17h'
  },
  {
    id: 'E002',
    name: 'Mme. Rasoa',
    role: 'nurse',
    phone: '+261 34 11 111 11',
    email: 'rasoa@salama.mg',
    schedule: 'Lun - Sam: 07h - 15h'
  },
  {
    id: 'E003',
    name: 'M. Rakoto',
    role: 'pharmacist',
    phone: '+261 34 22 222 22',
    email: 'rakoto@salama.mg',
    schedule: 'Lun - Ven: 09h - 18h'
  }
];

export const MOCK_PATIENTS = [
  {
    id: 'P001',
    internalId: 'ARC-2024-001',
    firstName: 'Jean',
    lastName: 'Rakoto',
    gender: 'M',
    birthDate: '1985-05-15',
    birthPlace: 'Antananarivo',
    nationality: 'Malagasy',
    maritalStatus: 'Marié',
    profession: 'Enseignant',
    address: 'Lot II M 45 Bis Analamahitsy',
    neighborhood: 'Antananarivo',
    phone: '+261 34 12 345 67',
    insurance: 'INIMERISOA',
    photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jean',
    medicalHistory: ['Hypertension', 'Diabète type 2'],
    allergies: ['Pénicilline'],
    chronicDiseases: ['Hypertension', 'Diabète type 2'],
    createdAt: '2024-01-01',
    status: 'active'
  }
];

export const MOCK_APPOINTMENTS = [
  {
    id: 'A001',
    patientId: 'P001',
    date: '2024-04-18',
    startTime: '09:00',
    endTime: '09:30',
    reason: 'Consultation générale',
    status: 'confirmed',
    doctor: 'Dr. Mahefa'
  }
];

export const MOCK_INVENTORY = [
  {
    id: 'I001',
    name: 'Paracétamol 500mg',
    category: 'Médicaments',
    quantity: 45,
    minThreshold: 50,
    maxThreshold: 200,
    unitPrice: 1500,
    expiryDate: '2025-12-31',
    supplier: 'Pharma+',
    batchNumber: 'LOT-2024-001'
  },
  {
    id: 'I002',
    name: 'Gants stériles',
    category: 'Consommables',
    quantity: 120,
    minThreshold: 100,
    maxThreshold: 500,
    unitPrice: 500,
    expiryDate: '2025-06-30',
    supplier: 'MediSupply',
    batchNumber: 'LOT-2024-045'
  }
];

export const MOCK_INVOICES = [
  {
    id: 'FAC-2024-001',
    patientId: 'P001',
    date: '2024-04-18',
    amount: 45000,
    status: 'paid',
    service: 'Consultation',
    description: 'Consultation générale et examen'
  }
];

export const MOCK_CONSULTATIONS = [
  {
    id: 'C001',
    patientId: 'P001',
    date: '2024-04-18',
    doctor: 'Dr. Mahefa',
    reason: 'Contrôle tensionnel',
    symptoms: 'Céphalées légères, légère fatigue',
    diagnosis: 'Hypertension bien contrôlée',
    treatment: 'Continuation lisinopril 10mg',
    notes: 'Patient stable. Suivi recommandé dans 3 mois',
    nextFollowUp: '2024-07-18'
  }
];

export const MOCK_PRESCRIPTIONS = [
  {
    id: 'PRX001',
    patientId: 'P001',
    consultationId: 'C001',
    date: '2024-04-18',
    doctor: 'Dr. Mahefa',
    medications: [
      { name: 'Lisinopril', dosage: '10mg', frequency: '1x par jour', duration: '3 mois', note: 'Le matin' },
      { name: 'Aspirine', dosage: '500mg', frequency: '1x par jour', duration: 'indéfini', note: 'Le soir' }
    ],
    status: 'active'
  }
];

export const MOCK_VITAL_SIGNS = [
  {
    id: 'VS001',
    patientId: 'P001',
    date: '2024-04-18',
    time: '09:30',
    systolicBP: 140,
    diastolicBP: 90,
    heartRate: 76,
    temperature: 36.8,
    weight: 82,
    height: 180,
    bmi: 25.3,
    spO2: 98,
    notes: 'Mesures prises le matin à jeun'
  },
  {
    id: 'VS002',
    patientId: 'P001',
    date: '2024-03-18',
    time: '10:00',
    systolicBP: 135,
    diastolicBP: 88,
    heartRate: 74,
    temperature: 36.6,
    weight: 81.5,
    height: 180,
    bmi: 25.1,
    spO2: 99,
    notes: 'Mesures prises le matin à jeun'
  }
];

export const MOCK_LABORATORY = [
  {
    id: 'LAB001',
    patientId: 'P001',
    date: '2024-04-15',
    type: 'Bilan sanguin complet',
    requestDate: '2024-04-15',
    completionDate: '2024-04-18',
    status: 'completed',
    results: [
      { test: 'Hémoglobine', value: 14.2, unit: 'g/dL', normal: 'M: 13.5-17.5', status: 'OK' },
      { test: 'Globules blancs', value: 7200, unit: '/mm³', normal: '4500-11000', status: 'OK' },
      { test: 'Plaquettes', value: 245000, unit: '/mm³', normal: '150000-400000', status: 'OK' },
      { test: 'Glucose', value: 105, unit: 'mg/dL', normal: '70-100', status: 'Élevé' },
      { test: 'Créatinine', value: 0.95, unit: 'mg/dL', normal: '0.7-1.3', status: 'OK' }
    ]
  }
];

export const MOCK_DIAGNOSIS = [
  {
    id: 'D001',
    patientId: 'P001',
    consultationId: 'C001',
    date: '2024-04-18',
    icd10Code: 'I10',
    description: 'Hypertension essentielle',
    severity: 'modérée',
    status: 'active',
    since: '2020-01-01',
    notes: 'Bien contrôlée par traitement'
  },
  {
    id: 'D002',
    patientId: 'P001',
    consultationId: 'C001',
    date: '2024-04-18',
    icd10Code: 'E11',
    description: 'Diabète sucré de type 2',
    severity: 'légère',
    status: 'active',
    since: '2018-06-15',
    notes: 'Stable sous traitement'
  }
];

export const MOCK_VACCINES = [
  {
    id: 'V001',
    patientId: 'P001',
    vaccineName: 'Vaccin COVID-19 (Pfizer)',
    dose: '3',
    date: '2023-12-15',
    nextDue: 'Annual',
    status: 'completed',
    batchNumber: 'FA1234'
  },
  {
    id: 'V002',
    patientId: 'P001',
    vaccineName: 'Grippe saisonnière',
    dose: '1',
    date: '2023-10-20',
    nextDue: '2024-10-15',
    status: 'due_soon',
    batchNumber: 'FLU2023'
  }
];

export const MOCK_DOCUMENTS = [
  {
    id: 'DOC001',
    patientId: 'P001',
    type: 'Ordonnance',
    title: 'Ordonnance 18/04/2024',
    date: '2024-04-18',
    uploadedBy: 'Dr. Mahefa',
    fileSize: '2.4 MB',
    url: '#'
  },
  {
    id: 'DOC002',
    patientId: 'P001',
    type: 'Résultat de laboratoire',
    title: 'Bilan sanguin complet',
    date: '2024-04-15',
    uploadedBy: 'Laboratoire Central',
    fileSize: '1.8 MB',
    url: '#'
  }
];

export const MOCK_INTERVENTIONS = [
  {
    id: 'INT001',
    patientId: 'P001',
    date: '2023-06-10',
    type: 'Anesthésie',
    procedure: 'Ablation appendicite',
    outcome: 'Succès',
    complications: 'Aucune',
    surgeon: 'Dr. Razafindratsinimba',
    hospital: 'Centre Médical Salama',
    notes: 'Intervention réussie sans complications'
  }
];
