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

      console.log('=== DEBUG: QueryParams envoyés ===');
      console.log(queryParams);

      const response = await apiService.getConsultations(queryParams);
      
      console.log('=== DEBUG: Réponse brute d\'apiService ===');
      console.log(response);
      console.log('Type de response:', typeof response);
      console.log('response.data:', response.data);
      console.log('response.data type:', typeof response.data);

      // apiService.handleResponse() retourne déjà l'objet traité
      const responseData = response;
      
      console.log('=== DEBUG: responseData après traitement ===');
      console.log(responseData);
      console.log('responseData.success:', responseData?.success);
      console.log('responseData.data:', responseData?.data);
      console.log('responseData.data type:', typeof responseData?.data);

      if (responseData?.success) {
        const data = responseData.data;
        let consultationsData = [];
        let total = 0;
        let totalPages = 0;

        console.log('=== DEBUG: Analyse des données ===');
        console.log('data:', data);
        console.log('data type:', typeof data);
        console.log('Array.isArray(data):', Array.isArray(data));
        console.log('data.data:', data?.data);
        console.log('Array.isArray(data.data):', Array.isArray(data?.data));

        // Laravel paginate retourne un objet avec data, total, last_page, etc.
        if (data && typeof data === 'object' && data.data && Array.isArray(data.data)) {
          consultationsData = data.data;
          total = data.total || data.data.length;
          totalPages = data.last_page || data.total_pages || 1;
          console.log('=== DEBUG: Format pagination Laravel détecté ===');
        } else if (Array.isArray(data)) {
          // Format direct: response.data est un tableau
          consultationsData = data;
          total = data.length;
          totalPages = 1;
          console.log('=== DEBUG: Format tableau direct détecté ===');
        } else {
          consultationsData = [];
          total = 0;
          totalPages = 1;
          console.log('=== DEBUG: Format non reconnu, tableau vide ===');
        }

        console.log('=== DEBUG: Résultats finaux ===');
        console.log('consultationsData:', consultationsData);
        console.log('consultationsData length:', consultationsData.length);
        console.log('total:', total);
        console.log('totalPages:', totalPages);

        setConsultations(consultationsData);
        setTotalPages(totalPages);
        setTotal(total);
        setDebugInfo({
          queryParams,
          responseData,
          consultationsData,
          total,
          totalPages
        });
      } else {
        console.log('=== DEBUG: Erreur dans la réponse ===');
        console.log('responseData.message:', responseData?.message);
        throw new Error(responseData?.message || 'Erreur lors du chargement');
      }
    } catch (err) {
      console.log('=== DEBUG: Exception attrapée ===');
      console.log('err:', err);
      console.log('err.message:', err.message);
      console.log('err.response:', err.response);
      console.log('err.response?.data:', err.response?.data);
      
      const errorMessage = err.response?.data?.message || err.message || 'Erreur lors du chargement des consultations';
      setError(errorMessage);
      toast.error(errorMessage);
      setDebugInfo({
        error: err,
        errorMessage,
        response: err.response
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Fonction de suppression
  const deleteConsultation = useCallback(async (id) => {
    console.log('=== DEBUG: Suppression de la consultation ===');
    console.log('ID à supprimer:', id);
    
    try {
      const response = await apiService.deleteConsultation(id);
      console.log('=== DEBUG: Réponse suppression ===');
      console.log(response);
      
      if (response?.success) {
        console.log('=== DEBUG: Suppression réussie ===');
        toast.success('Consultation supprimée avec succès');
        // Recharger les données après suppression
        await fetchConsultations();
        return true;
      } else {
        console.log('=== DEBUG: Erreur suppression ===');
        console.log(response?.message);
        throw new Error(response?.message || 'Erreur lors de la suppression');
      }
    } catch (err) {
      console.log('=== DEBUG: Exception suppression ===');
      console.log(err);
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
