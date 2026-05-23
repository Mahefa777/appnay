import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Patient, Appointment, InventoryItem, Invoice, User, Employee } from '../types';
import { MOCK_PATIENTS, MOCK_APPOINTMENTS, MOCK_INVENTORY, MOCK_INVOICES, MOCK_USER, MOCK_EMPLOYEES } from '../constants';

interface AppContextType {
  patients: Patient[];
  appointments: Appointment[];
  inventory: InventoryItem[];
  invoices: Invoice[];
  employees: Employee[];
  user: User;
  activeModule: string;
  setActiveModule: (module: string) => void;
  inventoryFilter: 'all' | 'alert' | 'expiry';
  setInventoryFilter: (filter: 'all' | 'alert' | 'expiry') => void;
  addPatient: (patient: Omit<Patient, 'id' | 'internalId' | 'createdAt'>) => void;
  addAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  updateInventoryQuantity: (id: string, amount: number) => void;
  updateInvoiceStatus: (id: string, status: 'paid' | 'pending' | 'cancelled') => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [user] = useState<User>(MOCK_USER);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'alert' | 'expiry'>('all');

  const addPatient = (newPatient: Omit<Patient, 'id' | 'internalId' | 'createdAt'>) => {
    const id = `P${String(patients.length + 1).padStart(3, '0')}`;
    const internalId = `ARC-2024-${String(patients.length + 1).padStart(3, '0')}`;
    const patient: Patient = {
      ...newPatient,
      id,
      internalId,
      createdAt: new Date().toISOString(),
    };
    setPatients([...patients, patient]);
  };

  const addAppointment = (newApt: Omit<Appointment, 'id'>) => {
    const id = `A${String(appointments.length + 1).padStart(3, '0')}`;
    setAppointments([...appointments, { ...newApt, id }]);
  };

  const addInventoryItem = (newItem: Omit<InventoryItem, 'id'>) => {
    const id = `I${String(inventory.length + 1).padStart(3, '0')}`;
    setInventory([...inventory, { ...newItem, id }]);
  };

  const addInvoice = (newInvoice: Omit<Invoice, 'id'>) => {
    const id = `FAC-2024-${String(invoices.length + 1).padStart(3, '0')}`;
    setInvoices([...invoices, { ...newInvoice, id }]);
  };

  const addEmployee = (newEmployee: Omit<Employee, 'id'>) => {
    const id = `E${String(employees.length + 1).padStart(3, '0')}`;
    setEmployees([...employees, { ...newEmployee, id }]);
  };

  const updateInventoryQuantity = (id: string, amount: number) => {
    setInventory(prev => prev.map(item => 
      item.id === id ? { ...item, quantity: Math.max(0, item.quantity + amount) } : item
    ));
  };

  const updateInvoiceStatus = (id: string, status: 'paid' | 'pending' | 'cancelled') => {
    setInvoices(prev => prev.map(inv => 
      inv.id === id ? { ...inv, status } : inv
    ));
  };

  const updatePatient = (id: string, updates: Partial<Patient>) => {
    setPatients(prev => prev.map(p => 
      p.id === id ? { ...p, ...updates } : p
    ));
  };

  return (
    <AppContext.Provider value={{ 
      patients, 
      appointments, 
      inventory, 
      invoices, 
      employees,
      user,
      activeModule,
      setActiveModule,
      inventoryFilter,
      setInventoryFilter,
      addPatient,
      addAppointment,
      addInventoryItem,
      addInvoice,
      addEmployee,
      updateInventoryQuantity,
      updateInvoiceStatus,
      updatePatient
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
