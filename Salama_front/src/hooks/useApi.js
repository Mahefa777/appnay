import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

// Hook personnalisé pour gérer les appels API
export const useApi = (apiCall, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiCall(...args);
      setData(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dependencies.length > 0) {
      execute();
    }
  }, dependencies);

  return { data, loading, error, execute };
};

// Hook pour les patients
export const usePatients = () => {
  return useApi(apiService.patients.getAll);
};

// Hook pour les rendez-vous
export const useAppointments = () => {
  return useApi(apiService.appointments.getAll);
};

// Hook pour les docteurs
export const useDoctors = () => {
  return useApi(apiService.doctors.getAll);
};

// Hook pour les services
export const useServices = () => {
  return useApi(apiService.services.getAll);
};

// Hook pour les factures
export const useInvoices = () => {
  return useApi(apiService.invoices.getAll);
};

// Hook pour les consultations
export const useConsultations = () => {
  return useApi(apiService.consultations.getAll);
};

// Hook pour les statistiques du dashboard
export const useDashboardStats = () => {
  return useApi(apiService.dashboard.getStats);
};

// Hook pour les prescriptions
export const usePrescriptions = () => {
  return useApi(apiService.prescriptions.getAll);
};

// Hook pour les signes vitaux
export const useVitalSigns = () => {
  return useApi(apiService.vitalSigns.getAll);
};

// Hook pour les tests de laboratoire
export const useLaboratoryTests = () => {
  return useApi(apiService.laboratoryTests.getAll);
};

// Hook pour les diagnostics
export const useDiagnoses = () => {
  return useApi(apiService.diagnoses.getAll);
};

// Hook pour les vaccinations
export const useVaccinations = () => {
  return useApi(apiService.vaccinations.getAll);
};

// Hook pour les médicaments
export const useMedicines = () => {
  return useApi(apiService.medicines.getAll);
};

// Hook pour le personnel
export const useStaff = () => {
  return useApi(apiService.staff.getAll);
};

// Hook pour l'inventaire
export const useInventory = () => {
  return useApi(apiService.inventory.getAll);
};

// Hook pour les articles en stock faible
export const useLowStockItems = () => {
  return useApi(apiService.inventory.getLowStock);
};

// Hook pour les articles en rupture de stock
export const useOutOfStockItems = () => {
  return useApi(apiService.inventory.getOutOfStock);
};
