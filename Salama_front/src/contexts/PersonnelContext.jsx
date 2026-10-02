import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/apiService.js';
import authService from '../services/authService.js';
import {
  normalizeRole,
  roleLabel,
  ROLE_ADMIN,
  ROLE_MEDECIN,
  ROLE_INFIRMIER,
  ROLE_SAGEFEMME,
  ROLE_PHARMACIEN,
  ROLES_SOIGNANTS,
} from '../constants/roles.js';

const PersonnelContext = createContext(null);

export function PersonnelProvider({ children }) {
  const [personnel, setPersonnel] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [forceReload, setForceReload] = useState(0);

  useEffect(() => {
    const verifyPersonnelSession = async () => {
      const token = localStorage.getItem('personnel_token');
      const etablissementToken = localStorage.getItem('etablissement_token');
      const fromEtablissementLogin = localStorage.getItem('from_etablissement_login') === 'true';

      // Si vient juste de la connexion établissement, réinitialiser la session précédente
      if (fromEtablissementLogin) {
        localStorage.removeItem('from_etablissement_login');
        localStorage.removeItem('personnel_data');
        localStorage.removeItem('personnel_token');
        setPersonnel(null);
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      if (!token || !etablissementToken) {
        setPersonnel(null);
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      // Pré-charger le cache pour affichage instantané sans scintillement
      const cached = localStorage.getItem('personnel_data');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setPersonnel(parsed);
          setIsAuthenticated(true);
        } catch {
          // Ignorer erreur JSON
        }
      }

      // Vérification obligatoire auprès du serveur (source de vérité)
      try {
        const res = await apiService.verifyPersonnelToken(token);
        if (res?.success && res?.personnel) {
          setPersonnel(res.personnel);
          setIsAuthenticated(true);
          localStorage.setItem('personnel_data', JSON.stringify(res.personnel));
        } else {
          // Token invalide, révoqué, expiré ou compte désactivé
          localStorage.removeItem('personnel_token');
          localStorage.removeItem('personnel_data');
          setPersonnel(null);
          setIsAuthenticated(false);

          if (res?.code === 'ACCOUNT_DISABLED') {
            window.dispatchEvent(new CustomEvent('account:disabled', {
              detail: { message: res.message || 'Votre compte a été désactivé' }
            }));
          } else if (res?.code === 'ETABLISSEMENT_DISABLED') {
            window.dispatchEvent(new CustomEvent('forcedLogout', {
              detail: { reason: res.message || 'Votre établissement a été désactivé' }
            }));
          }
        }
      } catch (error) {
        // En cas d'erreur 401/403 du serveur
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem('personnel_token');
          localStorage.removeItem('personnel_data');
          setPersonnel(null);
          setIsAuthenticated(false);
        }
      } finally {
        setLoading(false);
      }
    };

    verifyPersonnelSession();
  }, [forceReload]);

  // Écouter l'événement de réinitialisation après connexion établissement
  useEffect(() => {
    const handleReset = () => {
      setPersonnel(null);
      setIsAuthenticated(false);
      localStorage.removeItem('personnel_data');
      localStorage.removeItem('personnel_token');
      setForceReload(prev => prev + 1);
    };
    
    window.addEventListener('personnel:reset', handleReset);
    return () => window.removeEventListener('personnel:reset', handleReset);
  }, []);

  const login = async (etablissementId, nomComplet, password) => {
    const res = await apiService.loginPersonnel({
      etablissement_id: etablissementId,
      nom_complet: nomComplet,
      password,
    });
    if (res.success) {
      localStorage.setItem('personnel_token', res.token);
      localStorage.setItem('personnel_data', JSON.stringify(res.personnel));
      setPersonnel(res.personnel);
      setIsAuthenticated(true);
    }
    return res;
  };

  const logout = async () => {
    try {
      await apiService.logoutPersonnel();
    } catch {
      // Silencieux en cas d'erreur
    }
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    // Nettoyer aussi les tokens JWT s'ils existent
    authService.clearAuth();
    setPersonnel(null);
    setIsAuthenticated(false);
  };

  // Permission functions
  const hasPermission = (permission) => {
    if (!personnel) return false;
    const permissions = personnel.permissions || [];
    return permissions.includes('*') || permissions.includes(permission);
  };

  /** Rôle canonique du personnel connecté (null si non connecté / rôle inconnu). */
  const currentRole = () => (personnel ? normalizeRole(personnel.poste) : null);

  /**
   * Vérifie si le personnel connecté détient exactement ce rôle.
   * La comparaison est normalisée, ce qui rend la fonction tolérante aux
   * anciennes valeurs de poste (docteur, infirmiere, gerant...).
   * Le rôle admin reste à vérifier via `isAdmin()`.
   */
  const hasRole = (role) => {
    if (!personnel) return false;
    const normalized = normalizeRole(role);
    return currentRole() === normalized;
  };

  const isAdmin = () => hasRole(ROLE_ADMIN);
  const isMedecin = () => hasRole(ROLE_MEDECIN);
  const isInfirmier = () => hasRole(ROLE_INFIRMIER);
  const isSageFemme = () => hasRole(ROLE_SAGEFEMME);
  const isPharmacien = () => hasRole(ROLE_PHARMACIEN);

  /** Soignant (médecin, infirmier ou sage-femme). */
  const isSoignant = () => ROLES_SOIGNANTS.includes(currentRole());

  /** Libellé lisible du poste du personnel connecté. */
  const posteLibelle = () => roleLabel(personnel?.poste);

  return (
    <PersonnelContext.Provider
      value={{
        personnel,
        isAuthenticated,
        loading,
        login,
        logout,
        hasPermission,
        hasRole,
        currentRole,
        posteLibelle,
        isAdmin,
        isMedecin,
        isInfirmier,
        isSageFemme,
        isPharmacien,
        isSoignant,
      }}
    >
      {children}
    </PersonnelContext.Provider>
  );
}

export const usePersonnel = () => useContext(PersonnelContext);
