import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { usePersonnel } from './PersonnelContext.jsx';
import apiService from '../services/apiService.js';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const { isAuthenticated, loading: personnelLoading } = usePersonnel();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading]   = useState(true);

  // ── Chargement depuis l'API ──────────────────────────────────────────
  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiService.getParametresCentre();
      if (res.success && res.data) {
        setSettings(res.data);
      }
    } catch {
      // Silencieux — l'app fonctionne sans paramètres
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!personnelLoading && isAuthenticated) {
      loadSettings();
    } else {
      setLoading(false);
    }
  }, [loadSettings, isAuthenticated, personnelLoading]);

  // ── Mise à jour optimiste (instantanée sans rechargement API) ────────
  // Utilisée par SettingsPage pour que les changements soient visibles
  // partout dans l'app immédiatement après la sauvegarde.
  const updateSettings = useCallback((newData) => {
    setSettings(prev => prev ? { ...prev, ...newData } : newData);
  }, []);

  // ── Valeurs dérivées pratiques ───────────────────────────────────────
  const devise          = settings?.devise           || 'Ar';
  const nomCentre       = settings?.nom_centre       || null;
  // ── Résolution robuste de l'URL du logo ──
  const resolveLogoUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('data:') || url.startsWith('blob:')) return url;
    try {
      const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
      const apiOrigin = new URL(apiBase).origin;
      if (url.startsWith('http://') || url.startsWith('https://')) {
        const parsed = new URL(url);
        if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
          return `${apiOrigin}${parsed.pathname}${parsed.search}`;
        }
        return url;
      }
      return `${apiOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
    } catch {
      return url;
    }
  };

  const logoUrl         = resolveLogoUrl(settings?.logo_url);
  const medecinDirecteur= settings?.medecin_directeur|| '';
  const telephone       = settings?.telephone        || '';
  const adresse         = settings?.adresse          || '';
  const email           = settings?.email            || '';

  return (
    <SettingsContext.Provider value={{
      settings,
      loading,
      // Valeurs directement accessibles
      devise,
      nomCentre,
      logoUrl,
      medecinDirecteur,
      telephone,
      adresse,
      email,
      // Actions
      reload: loadSettings,
      updateSettings,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};
