import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../services/api.js';
import { MOCK_USER } from '../constants.js';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [user] = useState(MOCK_USER);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [inventoryFilter, setInventoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les données depuis l'API
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Charger les patients
      const patientsResponse = await apiService.patients.getAll();
      setPatients(patientsResponse.data?.data || patientsResponse.data || []);
      
      // Charger les rendez-vous
      const appointmentsResponse = await apiService.appointments.getAll();
      setAppointments(appointmentsResponse.data?.data || appointmentsResponse.data || []);
      
      // Charger l'inventaire (optionnel - peut échouer sans bloquer)
      try {
        const inventoryResponse = await apiService.inventory.getAll();
        setInventory(inventoryResponse.data?.data || inventoryResponse.data || []);
      } catch (invErr) {
        console.warn('Erreur lors du chargement de l\'inventaire:', invErr);
        setInventory([]);
      }
      
      // Charger les factures (optionnel)
      try {
        const invoicesResponse = await apiService.invoices.getAll();
        setInvoices(invoicesResponse.data?.data || invoicesResponse.data || []);
      } catch (invErr) {
        console.warn('Erreur lors du chargement des factures:', invErr);
        setInvoices([]);
      }
      
      // Charger les employés/docteurs
      const doctorsResponse = await apiService.doctors.getAll();
      setDoctors(doctorsResponse.data?.data || doctorsResponse.data || []);
      
      setLoading(false);
    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const addPatient = async (newPatient) => {
    try {
      const response = await apiService.patients.create(newPatient);
      setPatients([...patients, response.data.data]);
      return response.data.data;
    } catch (err) {
      console.error('Erreur lors de l\'ajout du patient:', err);
      throw err;
    }
  };

  const addAppointment = async (newApt) => {
    try {
      const response = await apiService.appointments.create(newApt);
      setAppointments([...appointments, response.data.data]);
      return response.data.data;
    } catch (err) {
      console.error('Erreur lors de l\'ajout du rendez-vous:', err);
      throw err;
    }
  };

  const addInventoryItem = async (newItem) => {
    try {
      const response = await apiService.inventory.create(newItem);
      setInventory([...inventory, response.data.data]);
      return response.data.data;
    } catch (err) {
      console.error('Erreur lors de l\'ajout de l\'inventaire:', err);
      throw err;
    }
  };

  const addInvoice = async (newInvoice) => {
    try {
      const response = await apiService.invoices.create(newInvoice);
      setInvoices([...invoices, response.data.data]);
      return response.data.data;
    } catch (err) {
      console.error('Erreur lors de l\'ajout de la facture:', err);
      throw err;
    }
  };

  const updateInventoryQuantity = async (id, amount) => {
    try {
      const item = inventory.find(i => i.id === id);
      if (item) {
        const updatedItem = { ...item, quantity: Math.max(0, item.quantity + amount) };
        const response = await apiService.inventory.update(id, updatedItem);
        setInventory(prev => prev.map(i => i.id === id ? updatedItem : i));
        return response.data.data;
      }
    } catch (err) {
      console.error('Erreur lors de la mise à jour de l\'inventaire:', err);
      throw err;
    }
  };

  const updateInvoiceStatus = async (id, status) => {
    try {
      const invoice = invoices.find(inv => inv.id === id);
      if (invoice) {
        const updatedInvoice = { ...invoice, status };
        const response = await apiService.invoices.update(id, updatedInvoice);
        setInvoices(prev => prev.map(inv => inv.id === id ? updatedInvoice : inv));
        return response.data.data;
      }
    } catch (err) {
      console.error('Erreur lors de la mise à jour de la facture:', err);
      throw err;
    }
  };

  const updatePatient = async (id, updates) => {
    try {
      const patient = patients.find(p => p.id === id);
      if (patient) {
        const updatedPatient = { ...patient, ...updates };
        const response = await apiService.patients.update(id, updatedPatient);
        setPatients(prev => prev.map(p => p.id === id ? updatedPatient : p));
        return response.data.data;
      }
    } catch (err) {
      console.error('Erreur lors de la mise à jour du patient:', err);
      throw err;
    }
  };

  return (
    <AppContext.Provider value={{ 
      patients, 
      appointments, 
      inventory, 
      invoices, 
      employees,
      doctors,
      user,
      activeModule,
      setActiveModule,
      inventoryFilter,
      setInventoryFilter,
      addPatient,
      addAppointment,
      addInventoryItem,
      addInvoice,
      updateInventoryQuantity,
      updateInvoiceStatus,
      updatePatient,
      loading,
      error,
      loadData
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
