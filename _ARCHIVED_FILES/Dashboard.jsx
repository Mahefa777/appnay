import { 
  Users, 
  Calendar, 
  CreditCard, 
  BarChart3, 
  Plus,
  Package,
  TrendingUp
} from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button.jsx';
import { Avatar, AvatarFallback } from '@/components/ui/avatar.jsx';
import { useApp } from '../context/AppContext.jsx';
import { ExportButton } from './ExportButton.jsx';
import { toast } from 'sonner';
// import { useDashboardStats } from '../hooks/useApi.js';

const REVENUE_DATA = [
  { month: 'Jan', revenue: 850000 },
  { month: 'Fév', revenue: 920000 },
  { month: 'Mar', revenue: 1100000 },
  { month: 'Avr', revenue: 1200000 },
  { month: 'Mai', revenue: 1050000 },
  { month: 'Juin', revenue: 1300000 },
];

export function Dashboard() {
  const { setActiveModule, patients, appointments, inventory, invoices } = useApp();
  
  // Données mockées pour les statistiques
  const stats = {
    totalPatients: patients.length,
    todayAppointments: appointments.filter(apt => {
      const today = new Date().toDateString();
      return new Date(apt.date).toDateString() === today;
    }).length,
    lowStockItems: inventory.filter(item => item.quantity <= item.minThreshold).length,
    unpaidInvoices: invoices.filter(inv => inv.status === 'impayée').length
  };
  
  const loading = false;
  const error = null;

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error}</div>;

  const formatRevenue = (revenue) => {
    if (revenue >= 1000000) {
      return `${(revenue / 1000000).toFixed(1)}M`;
    } else if (revenue >= 1000) {
      return `${(revenue / 1000).toFixed(0)}k`;
    }
    return revenue.toString();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tableau de bord</h1>
          <p className="text-gray-500">Bienvenue au Centre Médical Salama.</p>
        </div>
        <div className="flex gap-2">
          <ExportButton 
            data={[
              { Stat: 'Patients totaux', Valeur: stats?.patients_count || 0 },
              { Stat: 'Médecins', Valeur: stats?.doctors_count || 0 },
              { Stat: 'Consultations totales', Valeur: stats?.consultations_count || 0 },
              { Stat: 'Revenus totaux', Valeur: `${formatRevenue(stats?.total_revenue || 0)} MGA` }
            ]}
            fileName={`Dashboard_Stats_${new Date().toISOString().split('T')[0]}`}
            title="Statistiques Globales - Centre Médical Salama"
            variant="outline"
            size="sm"
          />
          <Button 
            size="sm" 
            className="bg-teal-600 hover:bg-teal-700" 
            onClick={() => {
              setActiveModule('consulter');
              toast.info('Redirection vers le module Consultations...');
            }}
          >
            <Plus className="mr-2 h-4 w-4" /> Nouvelle Consultation
          </Button>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Patients', value: (stats?.patients_count || 0).toString(), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Médecins', value: (stats?.doctors_count || 0).toString(), icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Consultations du jour', value: (stats?.consultations_today || 0).toString(), icon: Calendar, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Revenus (MGA)', value: formatRevenue(stats?.total_revenue || 0), icon: CreditCard, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 bg-white rounded-xl border shadow-sm flex items-center space-x-4"
          >
            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="p-6 bg-white rounded-xl border shadow-sm"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-lg">Tendances des Revenus</h3>
            <p className="text-sm text-gray-500">Évolution mensuelle des revenus (MGA)</p>
          </div>
          <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm font-medium">
            <TrendingUp className="h-4 w-4" />
            <span>+8.4% vs mois dernier</span>
          </div>
        </div>
        <div className="h-[300px] w-full flex flex-col justify-end gap-4 px-2 py-4">
          <div className="flex items-end justify-around h-full gap-2">
            {REVENUE_DATA.map((item, i) => {
              const maxRevenue = Math.max(...REVENUE_DATA.map(d => d.revenue));
              const height = (item.revenue / maxRevenue) * 100;
              return (
                <div key={i} className="flex flex-col items-center gap-2 flex-1">
                  <div
                    className="w-full bg-teal-500 rounded-t-lg transition-all hover:bg-teal-600 cursor-pointer"
                    style={{ height: `${height}%`, minHeight: '20px' }}
                    title={`${item.month}: ${item.revenue.toLocaleString()} MGA`}
                  />
                  <span className="text-xs text-gray-600 font-medium">{item.month}</span>
                  <span className="text-xs text-gray-500">{(item.revenue / 1000).toFixed(0)}k</span>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="p-6 bg-white rounded-xl border shadow-sm flex flex-col h-full">
          <h3 className="font-semibold mb-4">Consultations du jour</h3>
          <div className="space-y-4 flex-1">
            {stats?.today_consultations?.slice(0, 3).map((consultation, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{consultation.patient_name?.[0] || 'P'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{consultation.patient_name}</p>
                    <p className="text-xs text-gray-500">{consultation.time} - {consultation.doctor_name}</p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  consultation.status === 'completed' ? 'bg-green-100 text-green-700' : 
                  consultation.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 
                  'bg-red-100 text-red-700'
                }`}>
                  {consultation.status === 'completed' ? 'Terminée' : 
                   consultation.status === 'pending' ? 'En attente' : 'Annulée'}
                </span>
              </div>
            ))}
            {(!stats?.today_consultations || stats.today_consultations.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">Aucune consultation aujourd'hui.</p>
            )}
          </div>
          <Button 
            variant="ghost" 
            className="w-full mt-4 text-teal-600 hover:text-teal-700 hover:bg-teal-50"
            onClick={() => setActiveModule('consulter')}
          >
            Voir tout
          </Button>
        </div>
        <div className="p-6 bg-white rounded-xl border shadow-sm flex flex-col h-full">
          <h3 className="font-semibold mb-4">Consultations récentes</h3>
          <div className="space-y-4 flex-1">
            {stats?.recent_consultations?.slice(0, 3).map((consultation, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{consultation.patient_name?.[0] || 'P'}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{consultation.patient_name}</p>
                    <p className="text-xs text-gray-500">{consultation.date} - {consultation.doctor_name}</p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  consultation.status === 'completed' ? 'bg-green-100 text-green-700' : 
                  consultation.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 
                  'bg-red-100 text-red-700'
                }`}>
                  {consultation.status === 'completed' ? 'Terminée' : 
                   consultation.status === 'pending' ? 'En attente' : 'Annulée'}
                </span>
              </div>
            ))}
            {(!stats?.recent_consultations || stats.recent_consultations.length === 0) && (
              <p className="text-sm text-gray-500 text-center py-4">Aucune consultation récente.</p>
            )}
          </div>
          <Button 
            variant="ghost" 
            className="w-full mt-4 text-teal-600 hover:text-teal-700 hover:bg-teal-50"
            onClick={() => setActiveModule('consulter')}
          >
            Voir tout
          </Button>
        </div>
      </div>
    </div>
  );
}
