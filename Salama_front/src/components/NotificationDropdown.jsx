import { useState, useEffect, useRef } from 'react';
import { Bell, Calendar, AlertTriangle, Package, X, ExternalLink, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService.js';

const ICONS = {
  rdv: Calendar,
  alerte: AlertTriangle,
  stock: Package,
};

const BG_COLORS = {
  critique: 'bg-red-50 border-red-200',
  haute: 'bg-orange-50 border-orange-200',
  moyenne: 'bg-blue-50 border-blue-200',
  basse: 'bg-gray-50 border-gray-200',
};

const DOT_COLORS = {
  critique: 'bg-red-500',
  haute: 'bg-orange-500',
  moyenne: 'bg-blue-500',
  basse: 'bg-gray-400',
};

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ items: [], total: 0, non_lues: 0, critiques: 0, hautes: 0 });
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await apiService.getNotifications();
      if (res.success) setData(res.data);
    } catch {
      // silencieux
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Re-fetch when dropdown opens
  useEffect(() => {
    if (open) fetchNotifications();
  }, [open]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClick = (item) => {
    setOpen(false);
    if (item.lien) navigate(item.lien);
  };

  const unreadCount = data.critiques + data.hautes;

  const hasCritique = data.critiques > 0;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className={`relative p-2 rounded-lg transition-colors ${hasCritique ? 'bg-red-50 hover:bg-red-100 animate-pulse' : 'hover:bg-gray-100'}`}
        title={`${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`}
      >
        {loading && data.items.length === 0 ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-teal-600" />
        ) : (
          <Bell className={`h-5 w-5 ${hasCritique ? 'text-red-500' : 'text-gray-500'}`} />
        )}
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center h-4 min-w-[16px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-xl border border-gray-200 z-50 max-h-[70vh] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div>
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <p className="text-xs text-gray-500">
                {data.total > 0
                  ? `${data.critiques} critique${data.critiques > 1 ? 's' : ''}, ${data.hautes} haute${data.hautes > 1 ? 's' : ''}`
                  : 'Aucune notification'}
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-4 w-4 text-gray-400" />
            </button>
          </div>

          <div className="overflow-y-auto flex-1">
            {loading && data.items.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
              </div>
            ) : data.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Bell className="h-10 w-10 mb-2 opacity-50" />
                <p className="text-sm">Aucune notification</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {data.items.slice(0, 20).map((item) => {
                  const Icon = ICONS[item.type] || Bell;
                  return (
                    <div
                      key={item.id}
                      className={`px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 border-l-2 ${BG_COLORS[item.priorite] || 'border-gray-200'}`}
                      onClick={() => handleClick(item)}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${DOT_COLORS[item.priorite] || 'bg-gray-400'}`} />
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          item.type === 'rdv' ? 'bg-blue-100 text-blue-600' :
                          item.type === 'stock' ? 'bg-amber-100 text-amber-600' :
                          'bg-red-100 text-red-600'
                        }`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{item.titre}</p>
                          <p className="text-xs text-gray-600 mt-0.5 truncate">{item.message}</p>
                          {item.lien && (
                            <span className="inline-flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 mt-1">
                              <ExternalLink className="h-3 w-3" />
                              {item.lien_texte || 'Voir'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {data.items.length > 20 && (
            <div className="px-4 py-2.5 border-t border-gray-100 text-center">
              <button
                onClick={() => setOpen(false)}
                className="text-xs text-teal-600 hover:text-teal-700 font-medium"
              >
                Voir les {data.items.length} notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
