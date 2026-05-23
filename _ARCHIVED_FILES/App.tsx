/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  CreditCard, 
  UserCog, 
  Package, 
  BarChart3, 
  ShieldCheck, 
  Settings,
  LogOut,
  Search,
  Bell,
  Plus,
  Stethoscope
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarFooter, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset
} from '@/components/ui/sidebar';
import { 
  Popover, 
  PopoverContent, 
  PopoverHeader, 
  PopoverTitle, 
  PopoverTrigger 
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Toaster } from '@/components/ui/sonner';
import { MOCK_USER } from './constants';
import { useApp } from './context/AppContext.jsx';

// Module Components
import { ThemeProvider } from './components/ThemeProvider';
import { ThemeToggle } from './components/ThemeToggle';
import { GlobalSearch } from './components/GlobalSearch';

import { Dashboard } from './components/Dashboard';
import { PatientModule } from './components/PatientModule';
import { AgendaModule } from './components/AgendaModule';
import { BillingModule } from './components/BillingModule';
import { StockModule } from './components/StockModule';
import { PersonnelModule } from './components/PersonnelModule';
import { ReportingModule } from './components/ReportingModule';
import { SecurityModule } from './components/SecurityModule';
import { SettingsModule } from './components/SettingsModule';
import { DepartmentsModule } from './components/DepartmentsModule';
import { InsurancesModule } from './components/InsurancesModule';
import { PaymentsModule } from './components/PaymentsModule';
import { MedicalDocumentsModule } from './components/MedicalDocumentsModule';
import { AdmissionsModule } from './components/AdmissionsModule';
import { ConsultationModuleFixed } from './components/ConsultationModuleFixed';

export default function App() {
  const { activeModule, setActiveModule } = useApp();
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Nouveau Patient', description: 'M. Jean Dupont a été enregistré.', time: 'Il y a 5 min', read: false },
    { id: 2, title: 'Rupture de Stock', description: 'Le Paracétamol est en dessous du seuil.', time: 'Il y a 15 min', read: false },
    { id: 3, title: 'Rendez-vous', description: 'Mme. Sarah a annulé son RDV de 14h.', time: 'Il y a 1h', read: true },
    { id: 4, title: 'Facture Payée', description: 'Facture FAC-2024-001 réglée.', time: 'Il y a 2h', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'consulter', label: 'Consultations', icon: Stethoscope },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'facturation', label: 'Facturation', icon: CreditCard },
    { id: 'personnel', label: 'Personnel', icon: UserCog },
    { id: 'stocks', label: 'Pharmacie', icon: Package },
    { id: 'reporting', label: 'Reporting', icon: BarChart3 },
    { id: 'securite', label: 'Sécurité', icon: ShieldCheck },
    { id: 'parametres', label: 'Paramètres', icon: Settings },
    { id: 'hospitalisations', label: 'Hospitalisations', icon: Calendar },
    { id: 'departements', label: 'Départements', icon: LayoutDashboard },
    { id: 'assurances', label: 'Assurances', icon: ShieldCheck },
    { id: 'paiements', label: 'Paiements', icon: CreditCard },
    { id: 'documents', label: 'Documents Médicaux', icon: Users },
  ];

  const renderContent = () => {
    switch (activeModule) {
      case 'dashboard': return <Dashboard />;
      case 'consulter': return <ConsultationModuleFixed />;
      case 'patients': return <PatientModule />;
      case 'agenda': return <AgendaModule />;
      case 'facturation': return <BillingModule />;
      case 'stocks': return <StockModule />;
      case 'personnel': return <PersonnelModule />;
      case 'reporting': return <ReportingModule />;
      case 'securite': return <SecurityModule />;
      case 'parametres': return <SettingsModule />;
      case 'hospitalisations': return <AdmissionsModule />;
      case 'departements': return <DepartmentsModule />;
      case 'assurances': return <InsurancesModule />;
      case 'paiements': return <PaymentsModule />;
      case 'documents': return <MedicalDocumentsModule />;
      default: return <Dashboard />;
    }
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    <SidebarProvider>
      <div className="flex h-screen w-full bg-gray-50/50">
        <Sidebar className="border-r bg-white">
          <SidebarHeader className="p-4 border-b">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold">S</div>
              <span className="text-xl font-bold tracking-tight text-teal-800 uppercase">Salama</span>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-2">
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton 
                    onClick={() => setActiveModule(item.id)}
                    isActive={activeModule === item.id}
                    className={`w-full justify-start gap-3 px-3 py-2 rounded-lg transition-colors ${
                      activeModule === item.id 
                        ? 'bg-teal-50 text-teal-700 font-medium' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t">
            <div className="flex items-center space-x-3 mb-4">
              <Avatar className="h-9 w-9 border">
                <AvatarImage src={MOCK_USER.avatar} />
                <AvatarFallback>DM</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{MOCK_USER.name}</p>
                <p className="text-xs text-gray-500 truncate capitalize">{MOCK_USER.role}</p>
              </div>
            </div>
            <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 gap-3">
              <LogOut className="h-5 w-5" />
              <span>Déconnexion</span>
            </Button>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col overflow-hidden">
          <header className="h-16 border-b bg-white flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-4 flex-1 max-w-xl">
              <SidebarTrigger className="lg:hidden" />
              <GlobalSearch />
            </div>
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <Popover>
                <PopoverTrigger render={
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                    {unreadCount > 0 && (
                      <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                    )}
                  </Button>
                } />
                <PopoverContent className="w-80 p-0" align="end">
                  <PopoverHeader className="p-4 border-b">
                    <PopoverTitle className="text-sm font-bold">Notifications</PopoverTitle>
                  </PopoverHeader>
                  <ScrollArea className="h-[300px]">
                    <div className="flex flex-col">
                      {notifications.map((n) => (
                        <div 
                          key={n.id} 
                          className={`p-4 border-b last:border-0 hover:bg-gray-50 transition-colors cursor-pointer ${!n.read ? 'bg-teal-50/30' : ''}`}
                          onClick={() => {
                            setNotifications(prev => prev.map(notif => notif.id === n.id ? { ...notif, read: true } : notif));
                          }}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <p className={`text-sm ${!n.read ? 'font-bold text-teal-900' : 'font-medium text-gray-900'}`}>{n.title}</p>
                            {!n.read && <div className="w-2 h-2 bg-teal-500 rounded-full"></div>}
                          </div>
                          <p className="text-xs text-gray-500 mb-1">{n.description}</p>
                          <p className="text-[10px] text-gray-400">{n.time}</p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <div className="p-2 border-t bg-gray-50/50">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full text-xs text-teal-600 hover:text-teal-700 hover:bg-teal-50"
                      onClick={() => setActiveModule('reporting')}
                    >
                      Voir toutes les notifications
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
              <div className="h-8 w-[1px] bg-gray-200"></div>
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-900">Centre Médical Salama</p>
                <p className="text-xs text-gray-500">Antananarivo, Madagascar</p>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-gray-50/30">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModule}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </main>
        </SidebarInset>
      </div>
      <Toaster position="top-right" />
    </SidebarProvider>
    </ThemeProvider>
  );
}
