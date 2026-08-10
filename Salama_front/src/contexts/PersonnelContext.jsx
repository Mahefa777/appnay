import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/apiService.js';
import authService from '../services/authService.js';

const PersonnelContext = createContext(null);

export function PersonnelProvider({ children }) {
  const [personnel, setPersonnel] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [forceReload, setForceReload] = useState(0);

  useEffect(() => {
    const cached = localStorage.getItem('personnel_data');
    const token = localStorage.getItem('personnel_token');
    const etablissementToken = localStorage.getItem('etablissement_token');
    const fromEtablissementLogin = localStorage.getItem('from_etablissement_login') === 'true';
    const currentPath = window.location.pathname;
    
    // Si vient de la connexion établissement, ne jamais charger les données personnelles
    if (fromEtablissementLogin) {
      localStorage.removeItem('from_etablissement_login');
      localStorage.removeItem('personnel_data');
      localStorage.removeItem('personnel_token');
      setPersonnel(null);
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }
    
    // Si on est sur la page de login, ne pas charger les données personnelles
    // Cela permet d'afficher le formulaire de login personnel même si des données existent
    if (currentPath === '/login' || currentPath === '/register') {
      setLoading(false);
      return;
    }
    
    // Ne charger les données personnelles que si l'établissement est connecté
    if (cached && token && etablissementToken) {
      try {
        setPersonnel(JSON.parse(cached));
        setIsAuthenticated(true);
      } catch {
        localStorage.removeItem('personnel_data');
        localStorage.removeItem('personnel_token');
      }
    }
    
    setLoading(false);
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
