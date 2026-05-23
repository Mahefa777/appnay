export type Role = 'admin' | 'doctor' | 'nurse' | 'pharmacist' | 'secretary' | 'manager';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export interface Patient {
  id: string;
  internalId: string;
  firstName: string;
  lastName: string;
  gender: 'M' | 'F';
  birthDate: string;
  birthPlace: string;
  nationality: string;
  maritalStatus: string;
  profession: string;
  address: string;
  neighborhood: string;
  phone: string;
  insurance: string;
  photo?: string;
  medicalHistory: string[];
  allergies: string[];
  chronicDiseases: string[];
  createdAt: string;
  status: 'active' | 'archived' | 'deceased' | 'treatment' | 'consultation' | 'waiting' | 'urgent';
}

export interface VitalSigns {
  id: string;
  patientId: string;
  timestamp: string;
  bloodPressure: string;
  heartRate: number;
  temperature: number;
  glucose: number;
  weight: number;
  height: number;
  bmi: number;
}

export interface Consultation {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  reason: string;
  clinicalExam: string;
  diagnostic: string;
  actions: string[];
  prescription: string;
  additionalExams: string[];
  decision: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: 'urgent' | 'normal' | 'follow-up';
  status: 'planned' | 'confirmed' | 'absent' | 'completed';
  reason: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  therapeuticCategory: string;
  expiryDate: string;
  quantity: number;
  minThreshold: number;
  price: number;
}

export interface Invoice {
  id: string;
  patientId: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  paymentMethod?: 'mobile_money' | 'cash' | 'card';
}

export interface Employee {
  id: string;
  name: string;
  role: Role;
  phone: string;
  email: string;
  schedule: string;
}
