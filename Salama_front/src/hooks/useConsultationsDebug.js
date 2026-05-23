import { useState, useCallback, useEffect } from 'react';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';

export const useConsultationsDebug = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [debugInfo, setDebugInfo] = useState({});

  // Fonction de chargement avec debug
  const fetchConsultations = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDebugInfo({});
    
    try {
      console.log('🔍 Début du chargement des consultations...');
      
      const response = await apiService.getConsultations();
      
      console.log('📡 Réponse API brute:', response);
      console.log('📊 Type de response.data:', typeof response.data);
      console.log('📋 response.data est un tableau:', Array.isArray(response.data));
      
      // Sauvegarder les infos de debug
      setDebugInfo({
        responseType: typeof response.data,
        isArray: Array.isArray(response.data),
        dataKeys: response.data && typeof response.data === 'object' ? Object.keys(response.data) : [],
        fullResponse: response
      });
      
      if (response.success) {
        const data = response.data;
        
        // Gérer tous les formats possibles
        let consultationsData = [];
        let total = 0;
        
        if (Array.isArray(data)) {
          console.log('✅ Format: Tableau direct');
          consultationsData = data;
          total = data.length;
        } else if (data && data.data && Array.isArray(data.data)) {
          console.log('✅ Format: Paginé (data.data)');
          consultationsData = data.data;
          total = data.total || data.data.length;
        } else if (data && data.consultations && Array.isArray(data.consultations)) {
          console.log('✅ Format: data.consultations');
          consultationsData = data.consultations;
          total = data.total || data.consultations.length;
        } else if (data && typeof data === 'object') {
          console.log('🔍 Format: Objet, recherche des données...');
          // Chercher dans toutes les propriétés
          for (const [key, value] of Object.entries(data)) {
            if (Array.isArray(value)) {
              console.log(`📂 Trouvé tableau dans: ${key} (${value.length} éléments)`);
              consultationsData = value;
              total = value.length;
              break;
            }
          }
        } else {
          console.log('❌ Format non reconnu:', data);
        }
        
        console.log('📈 Données extraites:', consultationsData);
        console.log('🔢 Total:', total);
        
        setConsultations(consultationsData);
        
        if (consultationsData.length === 0) {
          toast.warning('Aucune consultation trouvée dans la réponse API');
        } else {
          toast.success(`${consultationsData.length} consultation(s) chargée(s)`);
        }
      } else {
        console.log('❌ Échec de la réponse:', response);
        setError(response.message || 'Erreur inconnue');
        toast.error(response.message || 'Erreur lors du chargement');
      }
    } catch (err) {
      console.error('💥 Erreur complète:', err);
      console.error('🌐 URL appelée:', err.config?.baseURL + err.config?.url);
      console.error('📤 Status:', err.response?.status);
      console.error('📝 Response data:', err.response?.data);
      
      const errorMessage = err.response?.data?.message || err.message || 'Erreur lors du chargement';
      setError(errorMessage);
      setDebugInfo(prev => ({
        ...prev,
        error: {
          message: errorMessage,
          status: err.response?.status,
          statusText: err.response?.statusText,
          responseData: err.response?.data,
          url: err.config?.baseURL + err.config?.url
        }
      }));
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Effet pour charger les données au montage
  useEffect(() => {
    fetchConsultations();
  }, [fetchConsultations]);

  return {
    consultations,
    loading,
    error,
    debugInfo,
    fetchConsultations,
    refetch: fetchConsultations,
    isLoading: loading,
    hasError: !!error,
    isEmpty: consultations.length === 0 && !loading
  };
};
