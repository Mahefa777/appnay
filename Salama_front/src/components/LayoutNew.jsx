import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { formatPersonName } from '../lib/utils.js';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  CreditCard, 
  UserCog, 
  Package, 
  BarChart3, 
  Settings,
  LogOut,
  Search,
  Menu,
  X,
  Heart,
  Microscope,
  Stethoscope,
  Syringe,
  FileText,
  Activity,
  Building2,
  HeartPulse,
  Pill,
  Shield,
  DollarSign,
  Clock
} from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import NotificationDropdown from './NotificationDropdown.jsx';
import GlobalSearchInput from './GlobalSearchInput.jsx';
import { useAbonnement } from '../contexts/AbonnementContext.jsx';
import SubscriptionAlert from './SubscriptionAlert.jsx';
import { toast } from 'sonner';
import { normalizeRole, ROLE_ADMIN, ROLE_MEDECIN, ROLE_PHARMACIEN } from '../constants/roles.js';

// Familles de rôles utilisées par la navigation (cf. constants/roles.js)
const ROLES_ADMIN = [ROLE_ADMIN];
// Personnel autorisé à établir un diagnostic / prescrire
const ROLES_MEDICAL = [ROLE_ADMIN, ROLE_MEDECIN, 'sagefemme'];
// Tout le personnel soignant (hors pharmacien)
const ROLES_PARAMEDICAL = [ROLE_ADMIN, ROLE_MEDECIN, 'infirmier', 'sagefemme'];
// Accès complet à l'application
const ROLES_ACCUEIL = [...ROLES_PARAMEDICAL, ROLE_PHARMACIEN];

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['*'], // Tout le personnel
  },
  {
    name: 'Patients',
    href: '/patients',
    icon: Users,
    module: 'patients',
    roles: ROLES_ACCUEIL,
  },
  {
    name: 'File d\'attente',
    href: '/waiting-queue',
    icon: Clock,
    module: 'waiting_queue',
    roles: ROLES_ACCUEIL,
  },
  {
    name: 'Consultations',
    href: '/consultations',
    icon: Stethoscope,
    module: 'consultations',
    roles: ROLES_ACCUEIL,
  },
  {
    name: 'Registre PF',
    href: '/registre-pf',
    icon: FileText,
    module: 'registre_pf',
    roles: ROLES_PARAMEDICAL,
  },
  {
    name: 'Analyses',
    href: '/analyses',
    icon: Microscope,
    module: 'laboratory',
    roles: [...ROLES_MEDICAL, ROLE_PHARMACIEN],
  },
  {
    name: 'Traitements',
    href: '/traitements',
    icon: Pill,
    module: 'treatments',
    roles: [...ROLES_PARAMEDICAL, 'pharmacien'],
  },
  // {
  //   name: 'Pharmacies',
  //   href: '/pharmacies',
  //   icon: Building2,
  //   module: 'pharmacy',
  //   roles: [...ROLES_MEDICAL, 'pharmacien'],
  // },
  {
    name: 'Médicaments',
    href: '/medicaments',
    icon: Package,
    module: 'pharmacy',
    roles: [...ROLES_PARAMEDICAL, 'pharmacien'],
  },
  {
    name: 'Matériel',
    href: '/materiel',
    icon: Activity,
    module: 'equipment',
    roles: ROLES_PARAMEDICAL,
  },
  // {
  //   name: 'Documents médicaux',
  //   href: '/medical-documents',
  //   icon: FileText,
  //   module: 'medical_documents',
  //   roles: [...ROLES_MEDICAL, 'secretaire', 'receptionniste'],
  // },
  // {
  //   name: 'Multi-sites',
  //   href: '/multi-location',
  //   icon: Building2,
  //   module: 'multi_location',
  //   roles: ROLES_ADMIN,
  // },
  {
    name: 'Registre CPN/Echo/PF',
    href: '/registre-cpn-echo-pf',
    icon: HeartPulse,
    module: 'registre_cpn',
    roles: ROLES_PARAMEDICAL,
  },
  {
    name: 'Statistiques',
    href: '/statistics',
    icon: BarChart3,
    module: 'statistics',
    roles: ROLES_MEDICAL,
  },
  {
    name: 'Sessions de soins',
    href: '/care-sessions',
    icon: Clock,
    roles: ROLES_PARAMEDICAL,
  },
  {
    name: 'Dashboard financier',
    href: '/transactions/dashboard',
    icon: BarChart3,
    module: 'billing',
    roles: ROLES_ADMIN,
  },
  {
    name: 'Mouvements & Caisse',
    href: '/transactions',
    icon: CreditCard,
    module: 'billing',
    roles: ROLES_ADMIN,
  },
  // {
  //   name: 'Paiements & Reçus',
  //   href: '/payments',
  //   icon: DollarSign,
  //   module: 'billing',
  //   roles: ROLES_ADMIN,
  // },
  {
    name: 'Audit Financier',
    href: '/financial-audit',
    icon: Shield,
    module: 'billing',
    roles: ROLES_ADMIN,
  },
  {
    name: 'Utilisateurs',
    href: '/users',
    icon: UserCog,
    roles: ROLES_ADMIN,
  },
  {
    name: 'Paramètres',
    href: '/settings',
    icon: Settings,
    roles: ROLES_ADMIN,
  },
  {
    name: 'Mon abonnement',
    href: '/mon-abonnement',
    icon: CreditCard,
    roles: ROLES_ADMIN,
  },
];


export default function LayoutNew() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { personnel, logout } = usePersonnel();
  const { etablissement, forgetEtablissement } = useEtablissement();
  // Nom et logo depuis SettingsContext (parametres_centre)
  const { nomCentre, logoUrl } = useSettings();
  const { isModuleAutorise } = useAbonnement();
  // Logo depuis SettingsContext ou EtablissementContext
  const [logoFailed, setLogoFailed] = useState(false);
  const rawLogoSrc = logoUrl || etablissement?.logo || null;
  const logoSrc = rawLogoSrc && (
    rawLogoSrc.startsWith('http://') ||
    rawLogoSrc.startsWith('https://') ||
    rawLogoSrc.startsWith('data:') ||
    rawLogoSrc.startsWith('blob:')
  )
    ? rawLogoSrc
    : rawLogoSrc
      ? `${(import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/api\/?$/, '')}/${rawLogoSrc.replace(/^\//, '')}`
      : null;
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setLogoFailed(false);
  }, [logoSrc]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Déconnexion réussie');
      navigate('/login');
    } catch (error) {
      toast.error('Erreur lors de la déconnexion');
    }
    setShowLogoutConfirm(false);
  };

  const handleFullDisconnect = async () => {
    try {
      await logout();
      forgetEtablissement();
      toast.success('Appareil dissocié avec succès');
      navigate('/etablissement-login');
    } catch (error) {
      toast.error('Erreur lors de la dissociation');
    }
    setShowLogoutConfirm(false);
  };

  // Verrouillage du scroll et gestion touche Escape pour la sidebar mobile
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sidebarOpen]);

  const filteredNavigation = navigation.filter(item => {
    // 1. Vérifier l'accès par module (selon le plan d'abonnement)
    if (item.module && !isModuleAutorise(item.module)) return false;
    
    // Le poste est normalisé : les anciennes valeurs (gerant, docteur,
    // infirmiere...) sont reconnues comme leur rôle canonique.
    const userPoste = normalizeRole(personnel?.poste);

    // Le gérant/admin a accès à tous les modules activés
    if (userPoste === ROLE_ADMIN) {
      return true;
    }

    if (item.roles) {
      if (item.roles.includes('*')) return true;
      if (!userPoste) return false;
      return item.roles.includes(userPoste);
    }

    return true;
  });

  return (
    <>
    <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden bg-slate-900/60 backdrop-blur-xs transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 sidebar shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 min-w-0">
            {logoSrc && !logoFailed ? (
              <img
                src={logoSrc}
                alt="Logo"
                className="h-10 w-auto max-w-10 object-contain flex-shrink-0"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-teal-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {(nomCentre || etablissement?.nom || 'C').charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-lg font-semibold truncate" style={{ color: 'var(--foreground)' }}>
              {nomCentre || etablissement?.nom || 'Centre Médical'}
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="h-6 w-6" style={{ color: 'var(--muted-foreground)' }} />
          </button>
        </div>

        <nav className="mt-6 px-3 flex-1 overflow-y-auto">
          <div className="space-y-1 pb-4">
            {filteredNavigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    sidebar-link group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                    ${isActive 
                      ? 'active' 
                      : ''
                    }
                  `}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon
                    className={`
                      mr-3 h-5 w-5 flex-shrink-0
                      ${isActive ? '' : ''}
                    `}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200 flex-shrink-0">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center">
                <span className="text-sm font-medium text-teal-700">
                  {personnel?.nom_complet?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">
                {formatPersonName(personnel) || 'Utilisateur'}
              </p>
              <p className="text-xs text-gray-500">
                {personnel?.poste || 'Rôle'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 min-h-screen flex flex-col">
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs shadow-xs border-b border-gray-200">
          <div className="flex items-center justify-between h-14 sm:h-16 px-3 sm:px-4 lg:px-6">
            <div className="flex items-center flex-1 min-w-0 mr-2">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 -ml-1.5 mr-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors"
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
              
              <div className="flex-1 max-w-xs sm:max-w-sm md:max-w-md">
                <GlobalSearchInput />
              </div>
            </div>

            <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
              <NotificationDropdown />

              {/* User menu */}
              <div className="relative">
                <Button variant="ghost" size="sm" onClick={() => setShowLogoutConfirm(true)} className="p-2 rounded-lg" title="Déconnexion">
                  <LogOut className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500 hover:text-red-600 transition-colors" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <SubscriptionAlert />
        <main className="flex-1 p-3 sm:p-4 md:p-6 w-full max-w-7xl mx-auto">
          <Outlet />
        </main>

      </div>
    </div>

    {/* Logout confirmation modal */}
    {showLogoutConfirm && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 animate-in zoom-in-95">
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <LogOut className="h-7 w-7 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Déconnexion</h3>
            <p className="mt-2 text-sm text-gray-500">
              Êtes-vous sûr de vouloir vous déconnecter ?
            </p>
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-sm cursor-pointer"
              >
                Se déconnecter
              </button>
            </div>

            <button
              onClick={handleFullDisconnect}
              className="w-full mt-2 text-xs text-slate-500 hover:text-slate-800 hover:underline py-1 transition-colors cursor-pointer"
            >
              Changer d'établissement sur cet appareil
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
