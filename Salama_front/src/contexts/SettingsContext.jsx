import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiService from '../services/apiService.js';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getParametresCentre();
      if (res.success && res.data) {
        setSettings(res.data);
      }
    } catch {
      // Silencieux
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const devise = settings?.devise || 'Ar';

  return (
    <SettingsContext.Provider value={{ settings, devise, loading, reload: loadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};
