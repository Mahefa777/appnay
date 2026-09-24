import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/apiService.js';
import { useTokenPolling } from '../hooks/useTokenPolling.js';

const EtablissementContext = createContext(null);

export function EtablissementProvider({ children }) {
  const [etablissement, setEtablissement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Activer le polling du token pour détecter les modifications en temps réel
  useTokenPolling(isAuthenticated, 3000); // Vérifier toutes les 3 secondes

  const verifyTokenServer = async () => {
    const token = localStorage.getItem('etablissement_token');
    const cached = localStorage.getItem('etablissement_data');
    
    if (!token) {
      setLoading(false);
      return;
    }

    // Si on a un token mais pas de cache, essayer de vérifier avec le serveur
    try {
      const res = await apiService.verifyEtablissementToken(token);
      if (res?.success && res?.etablissement) {
        // ✅ Toujours mettre à jour depuis le serveur — pas juste le cache
        setEtablissement(res.etablissement);
        localStorage.setItem('etablissement_data', JSON.stringify(res.etablissement));
        setIsAuthenticated(true);
      } else if (res?.success === false) {
        // Si token révoqué → vider le cache et rediriger
        localStorage.removeItem('etablissement_token');
        localStorage.removeItem('etablissement_data');
        setEtablissement(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      // En cas d'erreur 401 (token invalide), nettoyer et déconnecter
      if (error.response?.status === 401) {
        localStorage.removeItem('etablissement_token');
        localStorage.removeItem('etablissement_data');
        setEtablissement(null);
        setIsAuthenticated(false);
      }
      // Pour les autres erreurs, juste arrêter le chargement
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifyTokenServer();
  }, []);

  const login = async (email, password) => {
    const res = await apiService.loginEtablissement({ email, password });
    if (res.success) {
      // Nettoyer les données personnelles lors d'une nouvelle connexion établissement
      localStorage.removeItem('personnel_token');
      localStorage.removeItem('personnel_data');
      
      localStorage.setItem('etablissement_token', res.token);
      localStorage.setItem('etablissement_data', JSON.stringify(res.etablissement));
      setEtablissement(res.etablissement);
      setIsAuthenticated(true);
      
      // Déclencher un événement pour réinitialiser le PersonnelContext
      window.dispatchEvent(new CustomEvent('personnel:reset'));
    }
    return res;
  };

  const loginWithCode = async (code) => {
    const res = await apiService.loginEtablissementWithCode(code);
    if (res.success) {
      // Nettoyer les données personnelles lors d'une nouvelle connexion établissement
      localStorage.removeItem('personnel_token');
      localStorage.removeItem('personnel_data');
      
      localStorage.setItem('etablissement_token', res.token);
      localStorage.setItem('etablissement_data', JSON.stringify(res.etablissement));
      setEtablissement(res.etablissement);
      setIsAuthenticated(true);
      
      // Déclencher un événement pour réinitialiser le PersonnelContext
      window.dispatchEvent(new CustomEvent('personnel:reset'));
    }
    return res;
  };

  const updateEtablissement = (updatedData) => {
    setEtablissement(prev => {
      const updated = { ...prev, ...updatedData };
      localStorage.setItem('etablissement_data', JSON.stringify(updated));
      return updated;
    });
  };

  const reloadEtablissement = async () => {
    const token = localStorage.getItem('etablissement_token');
    if (!token) return;
    
    try {
      const res = await apiService.verifyEtablissementToken(token);
      if (res?.success && res?.etablissement) {
        setEtablissement(res.etablissement);
        localStorage.setItem('etablissement_data', JSON.stringify(res.etablissement));
      }
    } catch (error) {
      console.error('Erreur rechargement établissement:', error);
    }
  };

  const forgetEtablissement = () => {
    localStorage.removeItem('etablissement_token');
    localStorage.removeItem('etablissement_data');
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    localStorage.removeItem('forced_logout_in_progress');
    setEtablissement(null);
    setIsAuthenticated(false);
    window.dispatchEvent(new CustomEvent('personnel:reset'));
  };

  return (
    <EtablissementContext.Provider value={{
      etablissement,
      isAuthenticated,
      loading,
      login,
      loginWithCode,
      updateEtablissement,
      reloadEtablissement,
      forgetEtablissement
    }}>
      {children}
    </EtablissementContext.Provider>
  );
}

export const useEtablissement = () => useContext(EtablissementContext);
