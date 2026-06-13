import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/apiService.js';

const EtablissementContext = createContext(null);

export function EtablissementProvider({ children }) {
  const [etablissement, setEtablissement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      const token = localStorage.getItem('etablissement_token');
      const cached = localStorage.getItem('etablissement_data');

      if (token && cached && cached !== 'undefined') {
        try {
          setEtablissement(JSON.parse(cached)); // ✅ protégé
          setIsAuthenticated(true);
        } catch {
          // Cache corrompu — nettoyer
          localStorage.removeItem('etablissement_token');
          localStorage.removeItem('etablissement_data');
        }
      }
      setLoading(false);
    };
    checkToken();
  }, []);

  const login = async (email, password) => {
    const res = await apiService.loginEtablissement({ email, password });
    if (res.success) {
      localStorage.setItem('etablissement_token', res.token);
      localStorage.setItem('etablissement_data', JSON.stringify(res.etablissement));
      setEtablissement(res.etablissement);
      setIsAuthenticated(true);
    }
    return res;
  };

  return (
    <EtablissementContext.Provider value={{ etablissement, isAuthenticated, loading, login }}>
      {children}
    </EtablissementContext.Provider>
  );
}

export const useEtablissement = () => useContext(EtablissementContext);
