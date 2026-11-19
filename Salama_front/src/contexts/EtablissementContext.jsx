import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/apiService.js';
import { useTokenPolling } from '../hooks/useTokenPolling.js';
import {
  getEtablissementToken,
  getEtablissementCache,
  isEtablissementBound,
  saveEtablissementSession,
  saveEtablissementData,
  clearEtablissementToken,
  forgetEtablissementStorage,
} from '../services/etablissementSession.js';

const EtablissementContext = createContext(null);

export function EtablissementProvider({ children }) {
  // Hydratation immediate depuis le cache : l'appareil connait deja son
  // etablissement, on n'affiche jamais l'ecran de choix par reflexe.
  const [etablissement, setEtablissement] = useState(() => getEtablissementCache());
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(() => isEtablissementBound());
  // true = le credential etablissement doit etre ressaisi (revocation serveur).
  // Ce n'est pas une dissociation de l'appareil : la liaison est conservee.
  const [needsReauth, setNeedsReauth] = useState(false);

  // Activer le polling du token pour détecter les modifications en temps réel
  useTokenPolling(isAuthenticated && !needsReauth, 3000); // Vérifier toutes les 3 secondes

  // Le credential etablissement est revoque cote serveur : on le retire ainsi que
  // la session personnel qui en depend, mais l'appareil garde la memoire de son
  // etablissement. L'utilisateur ressaisit son acces, il ne rechoisit pas son
  // etablissement.
  const revokeEtablissementCredential = () => {
    clearEtablissementToken();
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    setNeedsReauth(true);
    window.dispatchEvent(new CustomEvent('personnel:reset'));
  };

  const verifyTokenServer = async () => {
    // Si on est sur l'espace SuperAdmin, ne pas vérifier le token établissement
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/tritor52')) {
      setLoading(false);
      return;
    }

    const token = getEtablissementToken();

    // Pas de credential : on reste lie a l'etablissement (cache conserve), il
    // faudra juste ressaisir l'acces etablissement.
    if (!token) {
      setNeedsReauth(isEtablissementBound());
      setLoading(false);
      return;
    }

    // Si on a un token mais pas de cache, essayer de vérifier avec le serveur
    try {
      const res = await apiService.verifyEtablissementToken(token);
      if (res?.success && res?.etablissement) {
        // ✅ Toujours mettre à jour depuis le serveur — pas juste le cache
        setEtablissement(res.etablissement);
        saveEtablissementData(res.etablissement);
        setIsAuthenticated(true);
        setNeedsReauth(false);
      } else if (res?.code === 'FORCED_LOGOUT' || res?.success === false) {
        // Token revoque => on perd le credential, PAS la liaison de l'appareil
        revokeEtablissementCredential();
      }
    } catch (error) {
      // Seule une revocation explicite (401) fait perdre le credential. Une
      // erreur reseau ou une panne du serveur ne doit jamais dissocier
      // l'appareil de son etablissement.
      if (error.response?.status === 401) {
        revokeEtablissementCredential();
      }
      // Pour les autres erreurs, juste arrêter le chargement
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifyTokenServer();
  }, []);

  // Synchronisation depuis la connexion unifiee du personnel
  useEffect(() => {
    const handleSynced = (e) => {
      if (e.detail) {
        setEtablissement(e.detail);
        setIsAuthenticated(true);
        setNeedsReauth(false);
      }
    };
    window.addEventListener('etablissement:synced', handleSynced);
    return () => window.removeEventListener('etablissement:synced', handleSynced);
  }, []);

  const login = async (email, password) => {
    const res = await apiService.loginEtablissement({ email, password });
    if (res.success) {
      // Nouvelle connexion etablissement => on (re)lie l'appareil a celui-ci
      localStorage.removeItem('personnel_token');
      localStorage.removeItem('personnel_data');

      saveEtablissementSession(res.token, res.etablissement);
      setEtablissement(res.etablissement);
      setIsAuthenticated(true);
      setNeedsReauth(false);
      
      // Déclencher un événement pour réinitialiser le PersonnelContext
      window.dispatchEvent(new CustomEvent('personnel:reset'));
    }
    return res;
  };

  const loginWithCode = async (code) => {
    const res = await apiService.loginEtablissementWithCode(code);
    if (res.success) {
      // Nouvelle connexion etablissement => on (re)lie l'appareil a celui-ci
      localStorage.removeItem('personnel_token');
      localStorage.removeItem('personnel_data');

      saveEtablissementSession(res.token, res.etablissement);
      setEtablissement(res.etablissement);
      setIsAuthenticated(true);
      setNeedsReauth(false);
      
      // Déclencher un événement pour réinitialiser le PersonnelContext
      window.dispatchEvent(new CustomEvent('personnel:reset'));
    }
    return res;
  };

  const updateEtablissement = (updatedData) => {
    setEtablissement(prev => {
      const updated = { ...prev, ...updatedData };
      saveEtablissementData(updated);
      return updated;
    });
  };

  const reloadEtablissement = async () => {
    const token = getEtablissementToken();
    if (!token) return;
    
    try {
      const res = await apiService.verifyEtablissementToken(token);
      if (res?.success && res?.etablissement) {
        setEtablissement(res.etablissement);
        saveEtablissementData(res.etablissement);
      }
    } catch (error) {
      console.error('Erreur rechargement établissement:', error);
    }
  };

  // Seule action qui dissocie reellement l'appareil de son etablissement
  // (« Changer d'établissement sur cet appareil »).
  const forgetEtablissement = () => {
    forgetEtablissementStorage();
    setEtablissement(null);
    setIsAuthenticated(false);
    setNeedsReauth(false);
    window.dispatchEvent(new CustomEvent('personnel:reset'));
  };

  return (
    <EtablissementContext.Provider value={{
      etablissement,
      isAuthenticated,
      // true = liaison conservee mais credential a ressaisir (revocation serveur)
      needsEtablissementReauth: needsReauth,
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
