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
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import { ExportButton } from './ExportButton';
import { toast } from 'sonner';

const REVENUE_DATA = [
  { month: 'Jan', revenue: 850000 },
  { month: 'Fév', revenue: 920000 },
  { month: 'Mar', revenue: 1100000 },
  { month: 'Avr', revenue: 1200000 },
  { month: 'Mai', revenue: 1050000 },
  { month: 'Juin', revenue: 1300000 },
];

export function Dashboard() {
  const { patients, appointments, inventory, setActiveModule, setInventoryFilter } = useApp();

  const getPatientName = (id: string) => {
    const p = patients.find(p => p.id === id);
    return p ? `${p.firstName} ${p.lastName}` : 'Inconnu';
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
              { Stat: 'Patients', Valeur: patients.length },
              { Stat: 'Rendez-vous', Valeur: appointments.length },
              { Stat: 'Articles Stock', Valeur: inventory.length },
              { Stat: 'Revenu Mensuel', Valeur: '1.2M MGA' }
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
              setActiveModule('patients');
              toast.info('Redirection vers le module Patients...');
            }}
          >
            <Plus className="mr-2 h-4 w-4" /> Nouveau Patient
          </Button>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Patients du jour', value: patients.length.toString(), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Revenus (MGA)', value: '1.2M', icon: CreditCard, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Temps d\'attente', value: '15 min', icon: BarChart3, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Rendez-vous', value: appointments.length.toString(), icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50' },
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
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="month" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                tickFormatter={(value) => `${value / 1000}k`}
              />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ 
                  borderRadius: '8px', 
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
                formatter={(value: number) => [`${value.toLocaleString()} MGA`, 'Revenu']}
              />
              <Bar 
                dataKey="revenue" 
                radius={[4, 4, 0, 0]}
                barSize={40}
              >
                {REVENUE_DATA.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={index === REVENUE_DATA.length - 1 ? '#0d9488' : '#99f6e4'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <div className="p-6 bg-white rounded-xl border shadow-sm flex flex-col h-full">
          <h3 className="font-semibold mb-4">Prochains Rendez-vous</h3>
          <div className="space-y-4 flex-1">
            {appointments.slice(0, 3).map((apt, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{getPatientName(apt.patientId)[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{getPatientName(apt.patientId)}</p>
                    <p className="text-xs text-gray-500">{apt.startTime} - Dr. Mahefa</p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  apt.status === 'confirmed' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {apt.status === 'confirmed' ? 'Confirmé' : 'Planifié'}
                </span>
              </div>
            ))}
          </div>
          <Button 
            variant="ghost" 
            className="w-full mt-4 text-teal-600 hover:text-teal-700 hover:bg-teal-50"
            onClick={() => setActiveModule('agenda')}
          >
            Voir tout
          </Button>
        </div>
        <div className="p-6 bg-white rounded-xl border shadow-sm flex flex-col h-full">
          <h3 className="font-semibold mb-4">Alertes Stocks</h3>
          <div className="space-y-4 flex-1">
            {inventory.filter(i => i.quantity <= i.minThreshold).slice(0, 3).map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Package className="h-5 w-5 text-red-600" />
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-red-600">Rupture imminente ({item.quantity} restants)</p>
                  </div>
                </div>
              </div>
            ))}
            {inventory.filter(i => i.quantity <= i.minThreshold).length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">Aucune alerte de stock.</p>
            )}
          </div>
          <Button 
            variant="ghost" 
            className="w-full mt-4 text-teal-600 hover:text-teal-700 hover:bg-teal-50"
            onClick={() => {
              setInventoryFilter('alert');
              setActiveModule('stocks');
            }}
          >
            Voir tout
          </Button>
        </div>
      </div>
    </div>
  );
}
