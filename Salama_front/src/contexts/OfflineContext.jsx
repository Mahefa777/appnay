import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import api from '../services/api.js';

const OfflineContext = createContext(null);

const STORAGE_QUEUE_KEY = 'salama_offline_queue';
const PING_INTERVAL_MS = 20000; // 20 secondes

/**
 * Contexte de gestion réseau, mode hors-ligne et file d'attente de synchronisation.
 * Conçu spécifiquement pour la résilience face aux coupures de courant et pannes réseau.
 */
export function OfflineProvider({ children }) {
  const [isOnline, setIsOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isServerReachable, setIsServerReachable] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  // File d'attente stockée en localStorage
  const [queue, setQueue] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUEUE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sauvegarder la file d'attente dès qu'elle change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(queue));
    } catch (e) {
      console.warn('Impossible de sauvegarder la file hors-ligne dans localStorage:', e);
    }
  }, [queue]);

  // Ping du serveur Salama pour vérifier la connectivité réelle
  const checkServerReachability = useCallback(async () => {
    if (!navigator.onLine) {
      setIsServerReachable(false);
      return false;
    }
    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
    try {
      // Endpoint /api/ping avec CORS valide
      const response = await fetch(`${apiBase}/ping`, {
        method: 'GET',
        cache: 'no-store',
        headers: { 'Accept': 'application/json' },
      });
      const reachable = response.ok;
      setIsServerReachable(reachable);
      return reachable;
    } catch {
      // Deuxième tentative avec /api/platform/info
      try {
        const res = await fetch(`${apiBase}/platform/info`, {
          method: 'GET',
          cache: 'no-store',
          headers: { 'Accept': 'application/json' },
        });
        const reachable = res.ok;
        setIsServerReachable(reachable);
        return reachable;
      } catch {
        setIsServerReachable(false);
        return false;
      }
    }
  }, []);

  // Détecter les changements d'état réseau du navigateur
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      checkServerReachability().then((reachable) => {
        if (reachable) {
          toast.success('Connexion rétablie', {
            description: 'Le système est de nouveau connecté au serveur Salama.',
          });
        }
      });
    };

    const handleOffline = () => {
      setIsOnline(false);
      setIsServerReachable(false);
      toast.warning('Mode Hors-ligne activé', {
        description: 'Coupure réseau détectée. Vos données sont sécurisées localement.',
        duration: 6000,
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Ping régulier
    const pingInterval = setInterval(checkServerReachability, PING_INTERVAL_MS);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(pingInterval);
    };
  }, [checkServerReachability]);

  // Ajouter une action à la file d'attente hors-ligne
  const addToQueue = useCallback((action) => {
    const item = {
      id: `queue_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      timestamp: new Date().toISOString(),
      status: 'pending',
      retryCount: 0,
      ...action,
    };

    setQueue((prev) => [...prev, item]);

    toast.info('Action enregistrée en mode secours', {
      description: `"${action.title || 'Opération'}" sera synchronisée dès le retour de la connexion.`,
      duration: 5000,
    });

    return item.id;
  }, []);

  // Supprimer un élément de la file
  const removeFromQueue = useCallback((id) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Vider la file
  const clearQueue = useCallback(() => {
    setQueue([]);
    localStorage.removeItem(STORAGE_QUEUE_KEY);
  }, []);

  // Synchronisation des actions en attente
  const syncQueue = useCallback(async () => {
    if (isSyncing || queue.length === 0) return;

    // Vérifier d'abord la connectivité
    const canConnect = await checkServerReachability();
    if (!canConnect) {
      toast.error('Serveur inaccessible', {
        description: 'La synchronisation sera relancée dès que le serveur redevient joignable.',
      });
      return;
    }

    setIsSyncing(true);
    let successCount = 0;
    let failedCount = 0;
    const remainingItems = [];

    for (const item of queue) {
      try {
        let response;
        if (item.method === 'POST') {
          response = await api.post(item.endpoint, item.payload);
        } else if (item.method === 'PUT') {
          response = await api.put(item.endpoint, item.payload);
        } else if (item.method === 'DELETE') {
          response = await api.delete(item.endpoint);
        }

        if (response && (response.status === 200 || response.status === 201 || response.data?.success)) {
          successCount++;
        } else {
          remainingItems.push({ ...item, retryCount: (item.retryCount || 0) + 1 });
          failedCount++;
        }
      } catch (err) {
        console.error('Erreur lors de la synchronisation de l\'action hors-ligne:', item, err);
        remainingItems.push({ ...item, retryCount: (item.retryCount || 0) + 1, lastError: err?.message });
        failedCount++;
      }
    }

    setQueue(remainingItems);
    setIsSyncing(false);
    setLastSyncTime(new Date());

    if (successCount > 0) {
      toast.success('Synchronisation terminée', {
        description: `${successCount} action${successCount > 1 ? 's' : ''} hors-ligne enregistrée${successCount > 1 ? 's' : ''} sur le serveur.`,
      });

      // Notifier les composants d'actualiser leurs données
      window.dispatchEvent(new CustomEvent('offline:synced'));
    }

    if (failedCount > 0) {
      toast.warning('Synchronisation partielle', {
        description: `${failedCount} action${failedCount > 1 ? 's' : ''} reste${failedCount > 1 ? 'nt' : ''} en attente.`,
      });
    }
  }, [isSyncing, queue, checkServerReachability]);

  // Déclencher la synchronisation automatique dès que la connexion revient
  useEffect(() => {
    if (isOnline && isServerReachable && queue.length > 0 && !isSyncing) {
      syncQueue();
    }
  }, [isOnline, isServerReachable, queue.length, isSyncing, syncQueue]);

  // Mode secours actif si hors-ligne OU si serveur injoignable
  const isSecoursMode = !isOnline || !isServerReachable;

  return (
    <OfflineContext.Provider
      value={{
        isOnline,
        isServerReachable,
        isSecoursMode,
        isSyncing,
        queue,
        pendingCount: queue.length,
        lastSyncTime,
        addToQueue,
        removeFromQueue,
        clearQueue,
        syncQueue,
        checkServerReachability,
      }}
    >
      {children}
    </OfflineContext.Provider>
  );
}

export const useOffline = () => {
  const context = useContext(OfflineContext);
  if (!context) {
    return {
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      isServerReachable: true,
      isSecoursMode: false,
      isSyncing: false,
      queue: [],
      pendingCount: 0,
      lastSyncTime: null,
      addToQueue: () => false,
      removeFromQueue: () => {},
      clearQueue: () => {},
      syncQueue: () => {},
      checkServerReachability: async () => true,
    };
  }
  return context;
};
