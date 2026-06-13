import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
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
  Bell,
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
  Pill
} from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
// import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions.jsx';
import { toast } from 'sonner';

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    permission: null,
  },
  {
    name: 'Patients',
    href: '/patients',
    icon: Users,
    permission: 'patients.view',
  },
  {
    name: 'Consultations',
    href: '/consultations',
    icon: Stethoscope,
    permission: 'consultations.view',
  },
  {
    name: 'Registre PF',
    href: '/registre-pf',
    icon: FileText,
    permission: null,
  },
  {
    name: 'Analyses',
    href: '/analyses',
    icon: Microscope,
    permission: 'analyses.view',
  },
  {
    name: 'Traitements',
    href: '/traitements',
    icon: Pill,
    permission: 'traitements.view',
  },
  // {
  //   name: 'Pharmacies',
  //   href: '/pharmacies',
  //   icon: Building2,
  //   permission: 'medicaments.view',
  // },
  {
    name: 'Médicaments',
    href: '/medicaments',
    icon: Package,
    permission: 'medicaments.view',
  },
  {
    name: 'Matériel',
    href: '/materiel',
    icon: Package,
    permission: null,
  },
  {
    name: 'Rendez-vous',
    href: '/rdv',
    icon: Calendar,
    permission: 'rdv.view',
  },
  {
    name: 'Registre CPN/Echo/PF',
    href: '/registre-cpn-echo-pf',
    icon: HeartPulse,
    permission: 'echo_cpn.view',
  },
  {
    name: 'Statistiques',
    href: '/statistics',
    icon: BarChart3,
    permission: null,
  },
  {
    name: 'Utilisateurs',
    href: '/users',
    icon: UserCog,
    permission: 'admin',
  },
];

export default function LayoutNew() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { personnel, logout } = usePersonnel();
  const { 
    canAccessConsultations, 
    canAccessPatients, 
    canAccessAnalyses, 
    canAccessTraitements, 
    canAccessMedicaments, 
    canAccessRDV, 
    canAccessPesonnels,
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
  };

  const filteredNavigation = navigation.filter(item => {
    if (!item.permission) return true;
    if (item.permission === 'admin') return isAdmin();
    if (item.permission === 'consultations.view') return canAccessConsultations();
    if (item.permission === 'patients.view') return canAccessPatients();
    if (item.permission === 'analyses.view') return canAccessAnalyses();
    if (item.permission === 'traitements.view') return canAccessTraitements();
    if (item.permission === 'medicaments.view') return canAccessMedicaments();
    if (item.permission === 'rdv.view') return canAccessRDV();
    if (item.permission === 'personnels.view') return canAccessPesonnels();
    return true;
  });

  return (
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
          <div className="flex items-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: 'var(--primary)' }}>
              <Heart className="h-5 w-5 text-white" />
            </div>
            <span className="ml-2 text-xl font-semibold" style={{ color: 'var(--foreground)' }}>
              Centre Médical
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
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Rechercher..."
                    className="pl-10 pr-4"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <Button variant="ghost" size="sm">
                <Bell className="h-5 w-5 text-gray-500" />
              </Button>

              {/* User menu */}
              <div className="relative">
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-5 w-5 text-gray-500" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
