import { useState, useCallback, useEffect } from 'react';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

export const useSimpleConsultations = () => {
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
    statut: '',
    statut_paiement: ''
  });

  // Fonction de chargement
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
      
      // apiService.handleResponse() retourne déjà l'objet traité
      const responseData = response;
      
      if (responseData?.success) {
        const data = responseData.data;
        let consultationsData = [];
        let total = 0;
        let totalPages = 0;

        // Laravel paginate retourne un objet avec data, total, last_page, etc.
        if (data && typeof data === 'object' && data.data && Array.isArray(data.data)) {
          consultationsData = data.data;
          total = data.total || data.data.length;
          totalPages = data.last_page || data.total_pages || 1;
        } else if (Array.isArray(data)) {
          // Format direct: response.data est un tableau
          consultationsData = data;
          total = data.length;
          totalPages = 1;
        } else {
          consultationsData = [];
          total = 0;
          totalPages = 1;
        }

        setConsultations(consultationsData);
        setPagination(prev => ({
          ...prev,
          total,
          totalPages
        }));
      } else {
        throw new Error(responseData?.message || 'Erreur lors du chargement');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Erreur lors du chargement des consultations';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  // Création
  const createConsultation = useCallback(async (consultationData) => {
    try {
      const response = await apiService.createConsultation(consultationData);
      
      if (response.success) {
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

  // Mise à jour
  const updateConsultation = useCallback(async (id, consultationData) => {
    try {
      const response = await apiService.updateConsultation(id, consultationData);
      
      if (response.success) {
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

  // Suppression
  const deleteConsultation = useCallback(async (id) => {
    try {
      const response = await apiService.deleteConsultation(id);
      
      if (response.success) {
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

  // Changement de page
  const changePage = useCallback((newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  }, []);

  // Changement de filtres
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Réinitialisation des filtres
  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      statut: '',
      statut_paiement: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Effet pour charger les données
  useEffect(() => {
    fetchConsultations();
  }, [fetchConsultations]);

  return {
    consultations,
    loading,
    error,
    pagination,
    filters,
    fetchConsultations,
    createConsultation,
    updateConsultation,
    deleteConsultation,
    changePage,
    updateFilters,
    resetFilters,
    refetch: () => fetchConsultations(),
    isLoading: loading,
    hasError: !!error,
    isEmpty: consultations.length === 0 && !loading
  };
};