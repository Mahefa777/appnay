import { useState, useCallback, useEffect } from 'react';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

export const useSimpleConsultationsDebug = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [debugInfo, setDebugInfo] = useState({});
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Fonction de chargement avec debug
  const fetchConsultations = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const queryParams = {
        page: 1,
        limit: 10,
        search: '',
        statut: '',
        statut_paiement: '',
        sort_by: 'date',
        sort_order: 'desc',
        ...params
      };

      const response = await apiService.getConsultations(queryParams);

      const responseData = response;

      if (responseData?.success) {
        const data = responseData.data;
        let consultationsData = [];
        let total = 0;
        let totalPages = 0;

        if (data && typeof data === 'object' && data.data && Array.isArray(data.data)) {
          consultationsData = data.data;
          total = data.total || data.data.length;
          totalPages = data.last_page || data.total_pages || 1;
        } else if (Array.isArray(data)) {
          consultationsData = data;
          total = data.length;
          totalPages = 1;
        } else {
          consultationsData = [];
          total = 0;
          totalPages = 1;
        }

        setConsultations(consultationsData);
        setTotalPages(totalPages);
        setTotal(total);
        setDebugInfo({ queryParams, responseData, consultationsData, total, totalPages });
      } else {
        throw new Error(responseData?.message || 'Erreur lors du chargement');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Erreur lors du chargement des consultations';
      setError(errorMessage);
      toast.error(errorMessage);
      setDebugInfo({ error: err, errorMessage, response: err.response });
    } finally {
      setLoading(false);
    }
  }, []);

  // Fonction de suppression
  const deleteConsultation = useCallback(async (id) => {
    try {
      const response = await apiService.deleteConsultation(id);
      if (response?.success) {
        toast.success('Consultation supprimée avec succès');
        await fetchConsultations();
        return true;
      } else {
        throw new Error(response?.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Erreur lors de la suppression';
      toast.error(errorMessage);
      throw err;
    }
  }, [fetchConsultations]);

  // Charger au montage
  useEffect(() => {
    fetchConsultations();
  }, [fetchConsultations]);

  return {
    consultations,
    loading,
    error,
    debugInfo,
    refetch: fetchConsultations,
    deleteConsultation,
    hasError: !!error,
    isEmpty: consultations.length === 0 && !loading,
    totalPages,
    total
  };
};
