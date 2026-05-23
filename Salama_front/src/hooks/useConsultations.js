import { useState, useEffect, useCallback, useMemo } from 'react';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

export const useConsultations = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    date_from: '',
    date_to: '',
    statut: '',
    statut_paiement: ''
  });

  // Optimisation: useCallback pour la fonction de chargement
  const fetchConsultations = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const queryParams = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
        ...params
      };

      const response = await apiService.getConsultations(queryParams);
      
      if (response.success) {
        const data = response.data;
        setConsultations(data.data || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0,
          totalPages: data.total_pages || 0
        }));
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Erreur lors du chargement des consultations';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  // Optimisation: useCallback pour la création
  const createConsultation = useCallback(async (consultationData) => {
    try {
      const response = await apiService.createConsultation(consultationData);
      
      if (response.success) {
        // Optimisation: Mise à jour optimée sans recharger tout
        setConsultations(prev => [response.data, ...prev]);
        setPagination(prev => ({
          ...prev,
          total: prev.total + 1
        }));
        toast.success('Consultation créée avec succès');
        return response.data;
      }
      throw new Error(response.message || 'Erreur lors de la création');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message;
      toast.error(errorMessage);
      throw err;
    }
  }, []);

  // Optimisation: useCallback pour la mise à jour
  const updateConsultation = useCallback(async (id, consultationData) => {
    try {
      const response = await apiService.updateConsultation(id, consultationData);
      
      if (response.success) {
        // Optimisation: Mise à jour optimée sans recharger tout
        setConsultations(prev => 
          prev.map(consultation => 
            consultation.id === id ? response.data : consultation
          )
        );
        toast.success('Consultation mise à jour avec succès');
        return response.data;
      }
      throw new Error(response.message || 'Erreur lors de la mise à jour');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message;
      toast.error(errorMessage);
      throw err;
    }
  }, []);

  // Optimisation: useCallback pour la suppression
  const deleteConsultation = useCallback(async (id) => {
    try {
      const response = await apiService.deleteConsultation(id);
      
      if (response.success) {
        // Optimisation: Mise à jour optimée sans recharger tout
        setConsultations(prev => prev.filter(consultation => consultation.id !== id));
        setPagination(prev => ({
          ...prev,
          total: prev.total - 1
        }));
        toast.success('Consultation supprimée avec succès');
        return true;
      }
      throw new Error(response.message || 'Erreur lors de la suppression');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message;
      toast.error(errorMessage);
      throw err;
    }
  }, []);

  // Optimisation: useCallback pour le changement de page
  const changePage = useCallback((newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  }, []);

  // Optimisation: useCallback pour le changement de filtres
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset à la première page
  }, []);

  // Optimisation: useCallback pour la réinitialisation
  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      date_from: '',
      date_to: '',
      statut: '',
      statut_paiement: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Optimisation: useMemo pour les consultations filtrées
  const filteredConsultations = useMemo(() => {
    if (!filters.search && !filters.statut && !filters.statut_paiement) {
      return consultations;
    }

    return consultations.filter(consultation => {
      const matchesSearch = !filters.search || 
        consultation.patient?.nom_complet?.toLowerCase().includes(filters.search.toLowerCase()) ||
        consultation.motif?.toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesStatut = !filters.statut || consultation.statut === filters.statut;
      const matchesPaiement = !filters.statut_paiement || consultation.statut_paiement === filters.statut_paiement;

      return matchesSearch && matchesStatut && matchesPaiement;
    });
  }, [consultations, filters]);

  // Effet pour charger les données
  useEffect(() => {
    fetchConsultations();
  }, [fetchConsultations]);

  return {
    // Données
    consultations: filteredConsultations,
    loading,
    error,
    pagination,
    filters,
    
    // Actions
    fetchConsultations,
    createConsultation,
    updateConsultation,
    deleteConsultation,
    changePage,
    updateFilters,
    resetFilters,
    
    // Utilitaires
    refetch: () => fetchConsultations(),
    isLoading: loading,
    hasError: !!error,
    isEmpty: consultations.length === 0 && !loading
  };
};
