import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/apiService.js';
import authService from '../services/authService.js';
import { saveEtablissementSession } from '../services/etablissementSession.js';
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

      if (!token || !etablissementToken) {
        setPersonnel(null);
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      const cached = localStorage.getItem('personnel_data');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setPersonnel(parsed);
          // Attendre la validation effective du token avant de passer isAuthenticated à true
        } catch {
          // ignore
        }
      }

      try {
        const res = await apiService.verifyPersonnelToken(token);
        if (res?.success && res?.personnel) {
          setPersonnel(res.personnel);
          setIsAuthenticated(true);
          localStorage.setItem('personnel_data', JSON.stringify(res.personnel));
        } else {
          localStorage.removeItem('personnel_token');
          localStorage.removeItem('personnel_data');
          setPersonnel(null);
          setIsAuthenticated(false);
          if (res?.code === 'ACCOUNT_DISABLED') {
            window.dispatchEvent(new CustomEvent('account:disabled', {
              detail: { message: res.message || 'Votre compte a ete desactive' }
            }));
          } else if (res?.code === 'ETABLISSEMENT_DISABLED') {
            window.dispatchEvent(new CustomEvent('forcedLogout', {
              detail: { reason: res.message || 'Votre etablissement a ete desactive' }
            }));
          }
        }
      } catch (error) {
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

  const login = async (identifiant, password) => {
    // Nettoyer les reliquats d'une session precedente avant une nouvelle tentative
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    localStorage.removeItem('etablissement_token');
    localStorage.removeItem('etablissement_data');

    const res = await apiService.loginPersonnel({ identifiant, password });
    if (res.success) {
      localStorage.setItem('personnel_token', res.token);
      localStorage.setItem('personnel_data', JSON.stringify(res.personnel));
      setPersonnel(res.personnel);
      setIsAuthenticated(true);
      if (res.etablissement?.token_permanent) {
        saveEtablissementSession(res.etablissement.token_permanent, res.etablissement);
        window.dispatchEvent(new CustomEvent('etablissement:synced', { detail: res.etablissement }));
      }
    }
    return res;
  };

  const logout = async () => {
    try { await apiService.logoutPersonnel(); } catch { /* silent */ }
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    authService.clearAuth();
    setPersonnel(null);
    setIsAuthenticated(false);
  };

  const hasPermission = (permission) => {
    if (!personnel) return false;
    const permissions = personnel.permissions || [];
    return permissions.includes('*') || permissions.includes(permission);
  };

  const currentRole = () => (personnel ? normalizeRole(personnel.poste) : null);

  const hasRole = (role) => {
    if (!personnel) return false;
    return currentRole() === normalizeRole(role);
  };

  const isAdmin = () => hasRole(ROLE_ADMIN);
  const isMedecin = () => hasRole(ROLE_MEDECIN);
  const isInfirmier = () => hasRole(ROLE_INFIRMIER);
  const isSageFemme = () => hasRole(ROLE_SAGEFEMME);
  const isPharmacien = () => hasRole(ROLE_PHARMACIEN);
  const isSoignant = () => ROLES_SOIGNANTS.includes(currentRole());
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