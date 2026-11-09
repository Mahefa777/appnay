import { useState, useRef, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, AlertTriangle, CheckCircle2, ShieldCheck, ZapOff, CloudOff, Info } from 'lucide-react';
import { useOffline } from '../contexts/OfflineContext.jsx';
import { Button } from './ui/Button.jsx';

/**
 * Indicateur d'état réseau en temps réel avec pastille dynamique et gestion du mode secours.
 * - Pastille Verte : "En ligne" (Serveur Salama connecté)
 * - Pastille Orange/Rouge : "Hors-ligne / Mode secours" (Coupure de courant ou panne réseau)
 * - Popover avec état détaillé et synchronisation manuelle des actions en attente
 */
export default function NetworkStatusIndicator() {
  const {
    isOnline,
    isServerReachable,
    isSecoursMode,
    isSyncing,
    pendingCount,
    queue,
    lastSyncTime,
    syncQueue,
    checkServerReachability
  } = useOffline();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Fermer le popover au clic extérieur
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bouton pastille d'état */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
          isSecoursMode
            ? 'bg-amber-100 text-amber-900 border border-amber-300 shadow-xs hover:bg-amber-200 animate-pulse'
            : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 hover:bg-emerald-100/80'
        }`}
        title={isSecoursMode ? "Mode secours actif (Coupure de courant ou réseau). Vos données sont sauvegardées localement." : "Système connecté au serveur Salama"}
        aria-label="État de la connexion"
      >
        {/* Point pulsant */}
        <span className="relative flex h-2 w-2">
          {isSecoursMode ? (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </>
          ) : (
            <>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </>
          )}
        </span>

        {/* Libellé responsive */}
        {isSecoursMode ? (
          <span className="flex items-center gap-1 font-semibold">
            <ZapOff className="h-3 w-3 text-amber-600 shrink-0" />
            <span className="hidden sm:inline">Hors-ligne (Secours)</span>
            <span className="sm:hidden">Secours</span>
          </span>
        ) : (
          <span className="hidden sm:inline text-emerald-800">
            En ligne
          </span>
        )}

        {/* Badge compteur d'actions en file d'attente */}
        {pendingCount > 0 && (
          <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-600 text-white shadow-xs">
            {pendingCount}
          </span>
        )}
      </button>

      {/* Popover détaillé */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-50 animate-in fade-in zoom-in-95">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${isSecoursMode ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                {isSecoursMode ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-900">
                  {isSecoursMode ? 'Mode Secours / Hors-ligne' : 'Système Opérationnel'}
                </h4>
                <p className="text-xs text-gray-500">
                  {isSecoursMode ? 'Coupure réseau ou alimentation' : 'Connecté au serveur Salama'}
                </p>
              </div>
            </div>

            <button
              onClick={() => checkServerReachability()}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              title="Tester la connexion"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Statuts des connexions */}
          <div className="py-3 space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
              <span className="text-gray-600">Accès Internet :</span>
              <span className={`font-medium flex items-center gap-1 ${isOnline ? 'text-emerald-600' : 'text-red-500'}`}>
                {isOnline ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {isOnline ? 'Actif' : 'Déconnecté'}
              </span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
              <span className="text-gray-600">Serveur Salama :</span>
              <span className={`font-medium flex items-center gap-1 ${isServerReachable ? 'text-emerald-600' : 'text-amber-600'}`}>
                {isServerReachable ? <CheckCircle2 className="h-3.5 w-3.5" /> : <CloudOff className="h-3.5 w-3.5" />}
                {isServerReachable ? 'Accessible' : 'Inaccessible'}
              </span>
            </div>

            {lastSyncTime && (
              <div className="text-[11px] text-gray-400 px-1">
                Dernière synchro : {new Date(lastSyncTime).toLocaleTimeString('fr-FR')}
              </div>
            )}
          </div>

          {/* Section Actions en attente (Offline Queue) */}
          <div className="pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-700">
                File d'attente hors-ligne ({pendingCount})
              </span>
              {pendingCount > 0 && !isSecoursMode && (
                <Button
                  size="sm"
                  onClick={syncQueue}
                  disabled={isSyncing}
                  className="h-7 text-xs bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1"
                >
                  <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Synchronisation...' : 'Synchroniser'}
                </Button>
              )}
            </div>

            {pendingCount === 0 ? (
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 flex items-center gap-2 text-xs text-emerald-800">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Toutes vos données sont synchronisées sur le serveur.</span>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {queue.map((item) => (
                  <div key={item.id} className="p-2 rounded-lg bg-amber-50/80 border border-amber-200/60 text-xs flex items-center justify-between">
                    <div className="truncate mr-2">
                      <p className="font-medium text-amber-900 truncate">{item.title || 'Action en attente'}</p>
                      <p className="text-[10px] text-amber-700">
                        {new Date(item.timestamp).toLocaleTimeString('fr-FR')}
                      </p>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-200 text-amber-800 font-bold shrink-0">
                      En attente
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Message de réassurance en cas de coupure */}
          {isSecoursMode && (
            <div className="mt-3 p-2.5 bg-blue-50/80 rounded-xl border border-blue-100 text-[11px] text-blue-800 flex items-start gap-2">
              <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                <strong>Protection coupure :</strong> Vos formulaires sont sauvegardés toutes les 15s. Les actions saisies seront envoyées dès le rétablissement de la liaison.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
