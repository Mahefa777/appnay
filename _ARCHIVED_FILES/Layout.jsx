import { useState } from 'react';
import { Outlet } from 'react-router-dom';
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
  Heart,
  Microscope,
  Stethoscope,
  Syringe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.jsx';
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
} from '@/components/ui/sidebar.jsx';
import { 
  Popover, 
  PopoverContent, 
  PopoverHeader, 
  PopoverTitle, 
  PopoverTrigger 
} from '@/components/ui/popover.jsx';
import { ScrollArea } from '@/components/ui/scroll-area.jsx';
import { Toaster } from '@/components/ui/sonner.jsx';
import { useApp } from '../context/AppContext.jsx';
import { Link, useLocation } from 'react-router-dom';

const navigation = [
  { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Patients', href: '/patients', icon: Users },
  { name: 'Consultations', href: '/consultations', icon: Stethoscope },
  { name: 'Prescriptions', href: '/prescriptions', icon: Syringe },
  { name: 'Signes Vitaux', href: '/vital-signs', icon: Heart },
  { name: 'Laboratoire', href: '/laboratory', icon: Microscope },
  { name: 'Diagnostic', href: '/diagnosis', icon: Heart },
  { name: 'Vaccination', href: '/vaccination', icon: ShieldCheck },
  { name: 'Agenda', href: '/agenda', icon: Calendar },
  { name: 'Facturation', href: '/billing', icon: CreditCard },
  { name: 'Pharmacie', href: '/pharmacy', icon: Package },
  { name: 'Personnel', href: '/staff', icon: UserCog },
  { name: 'Reporting', href: '/reporting', icon: BarChart3 },
  { name: 'Sécurité', href: '/security', icon: ShieldCheck },
  { name: 'Paramètres', href: '/settings', icon: Settings },
];

export function Layout() {
  const { user } = useApp();
  const location = useLocation();
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Nouveau patient', description: 'Jean Dupont vient de s\'inscrire', time: 'Il y a 5 min', read: false },
    { id: 2, title: 'Rappel consultation', description: 'Consultation avec Dr. Martin dans 30 min', time: 'Il y a 15 min', read: false },
    { id: 3, title: 'Stock faible', description: 'Le paracétamol est en stock faible', time: 'Il y a 1h', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex h-screen w-full bg-gray-50/50">
      {/* Sidebar - Fixed width */}
      <div className="w-64 bg-white border-r flex flex-col">
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <div>
              <h2 className="font-bold text-lg">Salama</h2>
              <p className="text-xs text-gray-500">Centre Médical</p>
            </div>
          </div>
        </div>
        
        {/* Navigation */}
        <div className="flex-1 p-4 overflow-y-auto">
          <nav className="space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  location.pathname === item.href 
                    ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-600 font-medium' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
        
        {/* Footer */}
        <div className="border-t p-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3 p-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatar} />
                <AvatarFallback>
                  {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name || 'Utilisateur'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.role || 'Médecin'}</p>
              </div>
            </div>
            <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 gap-3">
              <LogOut className="h-5 w-5" />
              <span>Déconnexion</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b bg-white flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Rechercher un patient, un dossier..." 
                className="pl-10 bg-gray-50 border-none focus-visible:ring-teal-500"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Popover>
              <PopoverTrigger className="relative p-2 hover:bg-gray-100 rounded-md transition-colors">
                <Bell className="h-5 w-5 text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                )}
              </PopoverTrigger>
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
                  >
                    Voir toutes les notifications
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-white">
          <Outlet />
        </main>
      </div>
      <Toaster />
    </div>
  );
}
