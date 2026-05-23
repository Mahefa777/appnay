import { Patient, User, Appointment, InventoryItem, Invoice, Employee } from './types';

export const MOCK_USER: User = {
  id: '1',
  name: 'Dr. Mahefa',
  email: 'diarymahefa605@gmail.com',
  role: 'admin',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mahefa'
};

export const MOCK_EMPLOYEES: Employee[] = [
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

export const MOCK_PATIENTS: Patient[] = [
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
    neighborhood: 'Analamahitsy',
    phone: '+261 34 00 000 01',
    insurance: 'ARO',
    medicalHistory: ['Appendicectomie en 2010'],
    allergies: ['Pénicilline'],
    chronicDiseases: ['Hypertension'],
    createdAt: '2024-01-10T08:00:00Z',
    status: 'active'
  },
  {
    id: 'P002',
    internalId: 'ARC-2024-002',
    firstName: 'Marie',
    lastName: 'Rasoa',
    gender: 'F',
    birthDate: '1992-11-20',
    birthPlace: 'Toamasina',
    nationality: 'Malagasy',
    maritalStatus: 'Célibataire',
    profession: 'Comptable',
    address: 'III L 12 Ambohijatovo',
    neighborhood: 'Ambohijatovo',
    phone: '+261 32 00 000 02',
    insurance: 'Ny Havana',
    medicalHistory: [],
    allergies: [],
    chronicDiseases: [],
    createdAt: '2024-02-15T10:30:00Z',
    status: 'active'
  }
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'A001',
    patientId: 'P001',
    doctorId: '1',
    date: '2024-04-10',
    startTime: '09:00',
    endTime: '09:30',
    priority: 'normal',
    status: 'planned',
    reason: 'Suivi tension'
  },
  {
    id: 'A002',
    patientId: 'P002',
    doctorId: '1',
    date: '2024-04-10',
    startTime: '10:00',
    endTime: '10:30',
    priority: 'urgent',
    status: 'confirmed',
    reason: 'Fièvre persistante'
  }
];

export const MOCK_INVENTORY: InventoryItem[] = [
  {
    id: 'I001',
    name: 'Paracétamol 500mg',
    category: 'Médicament',
    therapeuticCategory: 'Analgésique',
    expiryDate: '2025-12-31',
    quantity: 500,
    minThreshold: 50,
    price: 200
  },
  {
    id: 'I002',
    name: 'Amoxicilline 1g',
    category: 'Médicament',
    therapeuticCategory: 'Antibiotique',
    expiryDate: '2024-08-15',
    quantity: 20,
    minThreshold: 30,
    price: 1500
  }
];

export const MOCK_INVOICES: Invoice[] = [
  {
    id: 'FAC-2024-001',
    patientId: 'P001',
    date: '2024-04-01',
    amount: 25000,
    status: 'paid',
    paymentMethod: 'cash'
  },
  {
    id: 'FAC-2024-002',
    patientId: 'P002',
    date: '2024-04-05',
    amount: 45000,
    status: 'pending'
  }
];
