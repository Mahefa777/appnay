import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Button } from './ui/Button.jsx';
import { toast } from 'sonner';
import {
  ShieldCheck,
  Building2,
  UserCog,
  CreditCard,
  Settings,
  PlusCircle,
  LogOut,
  Menu,
  X
} from 'lucide-react';

const NAV_ITEMS = [
  {
    name: 'Tableau de bord',
    href: '/tritor52',
    exact: true,
    icon: Building2,
    description: 'Gestion des établissements',
  },
  {
    name: 'Utilisateurs',
    href: '/tritor52/utilisateurs',
    icon: UserCog,
    description: 'Gestion des comptes utilisateurs',
  },
  {
    name: 'Abonnements',
    href: '/tritor52/abonnements',
    icon: CreditCard,
    description: 'Gestion des plans et souscriptions',
  },
  {
    name: 'Paramètres',
    href: '/tritor52/parametres',
    icon: Settings,
    description: 'Configuration globale de la plateforme',
  },
  {
    name: 'Création',
    href: '/tritor52/etablissements/create',
    icon: PlusCircle,
    description: 'Création sécurisée d\'un établissement',
  },
];

export default function SuperAdminNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error('Erreur lors de la déconnexion SuperAdmin:', e);
    } finally {
      toast.success('Déconnexion réussie');
      navigate('/tritor52/login', { replace: true });
    }
  };

  const isLinkActive = (item) => {
    if (item.exact) {
      return location.pathname === item.href;
    }
    return location.pathname === item.href || location.pathname.startsWith(`${item.href}/`);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Marque */}
          <div className="flex items-center gap-6 lg:gap-8">
            <Link to="/tritor52" className="flex items-center gap-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-xs group-hover:bg-teal-700 transition-colors">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold text-gray-900 leading-tight">Salama</span>
                <span className="text-[10px] font-semibold tracking-wider uppercase text-teal-600">Super Admin</span>
              </div>
            </Link>

            {/* Liens Desktop */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isLinkActive(item);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      active
                        ? 'bg-teal-50 text-teal-700 font-semibold shadow-xs border border-teal-200/80'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-teal-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Côté Droit : Identité & Déconnexion */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2 pl-3 border-l border-gray-200 text-xs text-gray-500">
              <div className="h-7 w-7 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center text-xs">
                {(user?.nom_complet || user?.name || user?.email || 'A').charAt(0).toUpperCase()}
              </div>
              <span className="font-medium text-gray-700 max-w-[130px] truncate">
                {user?.nom_complet || user?.name || user?.email || 'Superadmin'}
              </span>
            </div>

            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="flex items-center gap-1.5 text-xs text-gray-700 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors h-8"
              title="Déconnexion"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Déconnexion</span>
            </Button>
          </div>

          {/* Boutons Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="h-8 px-2 text-xs text-gray-700 hover:text-red-600"
              title="Déconnexion"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none"
              aria-label="Ouvrir le menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu Déroulant Mobile */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg animate-in slide-in-from-top-2 duration-200">
          <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Navigation Superadmin
          </div>
          {NAV_ITEMS.map((item) => {
            const active = isLinkActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-teal-50 text-teal-700 font-semibold border border-teal-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-teal-600' : 'text-gray-400'}`} />
                <div>
                  <div className="leading-snug">{item.name}</div>
                  <div className="text-[11px] text-gray-400 font-normal">{item.description}</div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
