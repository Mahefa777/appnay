import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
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
import { usePermissions } from '../hooks/usePermissions.jsx';
import { useAbonnement } from '../contexts/AbonnementContext.jsx';
import SubscriptionAlert from './SubscriptionAlert.jsx';
import { toast } from 'sonner';

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    permission: null,
    // pas de module → toujours visible
  },
  {
    name: 'Patients',
    href: '/patients',
    icon: Users,
    permission: 'patients.view',
    module: 'patients',
  },
  {
    name: 'File d\'attente',
    href: '/waiting-queue',
    icon: Clock,
    permission: null,
    module: 'waiting_queue',
  },
  {
    name: 'Consultations',
    href: '/consultations',
    icon: Stethoscope,
    permission: 'consultations.view',
    module: 'consultations',
  },
  {
    name: 'Registre PF',
    href: '/registre-pf',
    icon: FileText,
    permission: null,
    module: 'registre_pf',
  },
  {
    name: 'Analyses',
    href: '/analyses',
    icon: Microscope,
    permission: null,
    module: 'laboratory',
  },
  {
    name: 'Traitements',
    href: '/traitements',
    icon: Pill,
    permission: null,
    module: 'treatments',
  },
  {
    name: 'Pharmacies',
    href: '/pharmacies',
    icon: Building2,
    permission: null,
    module: 'pharmacy',
  },
  {
    name: 'Médicaments',
    href: '/medicaments',
    icon: Package,
    permission: null,
    module: 'pharmacy',
  },
  {
    name: 'Matériel',
    href: '/materiel',
    icon: Activity,
    permission: null,
    module: 'equipment',
  },
  {
    name: 'Documents médicaux',
    href: '/medical-documents',
    icon: FileText,
    permission: null,
    module: 'medical_documents',
  },
  {
    name: 'Multi-sites',
    href: '/multi-location',
    icon: Building2,
    permission: null,
    module: 'multi_location',
  },
  {
    name: 'Registre CPN/Echo/PF',
    href: '/registre-cpn-echo-pf',
    icon: HeartPulse,
    permission: 'echo_cpn.view',
    module: 'registre_cpn',
  },
  {
    name: 'Statistiques',
    href: '/statistics',
    icon: BarChart3,
    permission: null,
    module: 'statistics',
  },
  {
    name: 'Dashboard Finances',
    href: '/transactions/dashboard',
    icon: BarChart3,
    permission: null,
    module: 'financial_dashboard',
  },
  {
    name: 'Mouvements',
    href: '/transactions',
    icon: CreditCard,
    permission: null,
    module: 'billing',
  },
  {
    name: 'Utilisateurs',
    href: '/users',
    icon: UserCog,
    permission: 'admin',
  },
  {
    name: 'Paramètres',
    href: '/settings',
    icon: Settings,
    permission: 'admin',
  },
  {
    name: 'Mon abonnement',
    href: '/mon-abonnement',
    icon: CreditCard,
    permission: null,
    // pas de module → toujours visible
  },
];


export default function LayoutNew() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { personnel, logout } = usePersonnel();
  const { etablissement } = useEtablissement();
  // Nom et logo depuis SettingsContext (parametres_centre)
  const { nomCentre, logoUrl } = useSettings();
  const { isModuleAutorise } = useAbonnement();
  
  // Ajouter timestamp pour éviter le cache du navigateur
  const logoWithTimestamp = logoUrl ? `${logoUrl}?t=${Date.now()}` : null;
  const { 
    canAccessConsultations, 
    canAccessPatients, 
    canAccessAnalyses, 
    canAccessTraitements, 
    canAccessMedicaments, 
    canAccessRDV, 
    canAccessPersonnels,
    isAdmin
  } = usePermissions();
  const location = useLocation();
  const navigate = useNavigate();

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

  const filteredNavigation = navigation.filter(item => {
    // Vérifier l'accès par module (pour les modules premium)
    if (item.module && !isModuleAutorise(item.module)) return false;
    
    // Vérifier les permissions
    if (!item.permission) return true;
    if (item.permission === 'admin') return isAdmin();
    if (item.permission === 'consultations.view') return canAccessConsultations();
    if (item.permission === 'patients.view') return canAccessPatients();
    if (item.permission === 'analyses.view') return canAccessAnalyses();
    if (item.permission === 'traitements.view') return canAccessTraitements();
    if (item.permission === 'medicaments.view') return canAccessMedicaments();
    if (item.permission === 'rdv.view') return canAccessRDV();
    if (item.permission === 'personnels.view') return canAccessPersonnels();
    return true;
  });

  return (
    <>
    <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden bg-gray-600 bg-opacity-75"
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
            {logoWithTimestamp ? (
              <img
                key={logoWithTimestamp}
                src={logoWithTimestamp}
                alt="Logo"
                className="h-10 w-auto max-w-10 object-contain flex-shrink-0"
                onError={(e) => { e.target.style.display = 'none'; }}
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
                {personnel?.nom_complet || 'Utilisateur'}
              </p>
              <p className="text-xs text-gray-500">
                {personnel?.poste || 'Rôle'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden"
              >
                <Menu className="h-6 w-6 text-gray-500" />
              </button>
              
              <div className="ml-4 flex-1 md:ml-0 md:max-w-md">
                <GlobalSearchInput />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <NotificationDropdown />

              {/* User menu */}
              <div className="relative">
                <Button variant="ghost" size="sm" onClick={() => setShowLogoutConfirm(true)}>
                  <LogOut className="h-5 w-5 text-gray-500" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <SubscriptionAlert />
        <main className="p-4 sm:p-6 lg:p-8">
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
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setShowLogoutConfirm(false)}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
