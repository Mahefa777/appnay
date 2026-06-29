import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/apiService.js';
import authService from '../services/authService.js';

const PersonnelContext = createContext(null);

export function PersonnelProvider({ children }) {
  const [personnel, setPersonnel] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = localStorage.getItem('personnel_data');
    const token = localStorage.getItem('personnel_token');
    if (cached && token) {
      try {
        setPersonnel(JSON.parse(cached));
        setIsAuthenticated(true);
      } catch {
        localStorage.removeItem('personnel_data');
        localStorage.removeItem('personnel_token');
      }
    }
    setLoading(false);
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

  const hasRole = (role) => {
    if (!personnel) return false;
    return personnel.poste === role || personnel.poste === 'admin';
  };

  const isAdmin = () => hasRole('admin') || hasRole('gerant');
  const isMedecin = () => hasRole('medecin') || hasRole('docteur');
  const isInfirmier = () => hasRole('infirmiere');
  const isSecretaire = () => hasRole('secretaire');
  const isLaborantin = () => hasRole('laborantin');

  return (
    <PersonnelContext.Provider value={{ personnel, isAuthenticated, loading, login, logout, hasPermission, hasRole, isAdmin, isMedecin, isInfirmier, isSecretaire, isLaborantin }}>
      {children}
    </PersonnelContext.Provider>
  );
}

export const usePersonnel = () => useContext(PersonnelContext);
