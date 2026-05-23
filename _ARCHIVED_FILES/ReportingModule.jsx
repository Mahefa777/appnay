import { 
  TrendingUp, 
  Users, 
  CreditCard, 
  Package,
  Download,
  Calendar,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Button } from '@/components/ui/button.jsx';
import { ExportButton } from './ExportButton.jsx';
import { useApp } from '../context/AppContext.jsx';

export function ReportingModule() {
  const { patients, invoices, inventory } = useApp();

  const totalRevenue = invoices.reduce((acc, inv) => acc + (inv.status === 'paid' ? inv.amount : 0), 0);
  const pendingRevenue = invoices.reduce((acc, inv) => acc + (inv.status === 'pending' ? inv.amount : 0), 0);
  const lowStockItems = inventory.filter(item => item.quantity <= item.minThreshold).length;

  const revenueData = [
    { month: 'Jan', revenue: 1200000 },
    { month: 'Fév', revenue: 1500000 },
    { month: 'Mar', revenue: 1100000 },
    { month: 'Avr', revenue: totalRevenue },
  ];

  const patientGrowthData = [
    { day: 'Lun', count: 12 },
    { day: 'Mar', count: 18 },
    { day: 'Mer', count: 15 },
    { day: 'Jeu', count: 22 },
    { day: 'Ven', count: 20 },
    { day: 'Sam', count: 10 },
  ];

  const stockDistribution = [
    { name: 'Médicaments', value: 65 },
    { name: 'Consommables', value: 25 },
    { name: 'Matériel', value: 10 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pilotage & Reporting</h1>
          <p className="text-gray-500">Analysez les performances et l'activité du centre.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Calendar className="mr-2 h-4 w-4" /> Ce mois
          </Button>
          <ExportButton 
            data={invoices.map(inv => ({
              Facture: inv.id,
              Patient: inv.patientId,
              Date: inv.date,
              Montant: inv.amount,
              Statut: inv.status
            }))}
            fileName="rapport_activite"
            title="Rapport d'Activité Centre Médical Salama"
            className="bg-teal-600 hover:bg-teal-700"
            label="Exporter le rapport"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Chiffre d'Affaires</CardTitle>
            <CreditCard className="h-4 w-4 text-teal-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRevenue.toLocaleString()} MGA</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" /> +12.5% vs mois dernier
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Nouveaux Patients</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{patients.length}</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" /> +5.2% vs mois dernier
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Alertes Stock</CardTitle>
            <Package className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-red-600 flex items-center mt-1">
              <ArrowDownRight className="h-3 w-3 mr-1" /> -2 articles vs hier
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Taux d'Occupation</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">78%</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" /> +2.1% vs mois dernier
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Évolution du Chiffre d'Affaires</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <div className="h-full flex flex-col justify-end gap-4 px-2 py-4">
              <div className="flex items-end justify-around h-full gap-2">
                {revenueData.map((item, i) => {
                  const maxRevenue = Math.max(...revenueData.map(d => d.revenue));
                  const height = (item.revenue / maxRevenue) * 100;
                  return (
                    <div key={i} className="flex flex-col items-center gap-2 flex-1">
                      <div
                        className="w-full bg-teal-500 rounded-t-lg transition-all hover:bg-teal-600 cursor-pointer"
                        style={{ height: `${height}%`, minHeight: '20px' }}
                        title={`${item.month}: ${item.revenue.toLocaleString()} MGA`}
                      />
                      <span className="text-xs text-gray-600 font-medium">{item.month}</span>
                      <span className="text-xs text-gray-500">{(item.revenue / 1000000).toFixed(1)}M</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Flux de Patients (Semaine)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <div className="h-full flex flex-col justify-end gap-4 px-2 py-4">
              <div className="flex items-end justify-around h-full gap-1">
                {patientGrowthData.map((item, i) => {
                  const maxCount = Math.max(...patientGrowthData.map(d => d.count));
                  const height = (item.count / maxCount) * 100;
                  return (
                    <div key={i} className="flex flex-col items-center gap-2 flex-1">
                      <div
                        className="w-full bg-blue-500 rounded-t-lg transition-all hover:bg-blue-600 cursor-pointer"
                        style={{ height: `${height}%`, minHeight: '20px' }}
                        title={`${item.day}: ${item.count} patients`}
                      />
                      <span className="text-xs text-gray-600 font-medium">{item.day}</span>
                      <span className="text-xs text-gray-500">{item.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Distribution du Stock</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <div className="flex items-center gap-8 w-full">
              <div className="flex-1 flex justify-center">
                <div className="relative w-48 h-48">
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    <circle cx="100" cy="100" r="80" fill="none" strokeWidth="40" stroke="#0d9488" strokeDasharray="205 513" strokeDashoffset="0" />
                    <circle cx="100" cy="100" r="80" fill="none" strokeWidth="40" stroke="#0ea5e9" strokeDasharray="64 513" strokeDashoffset="-205" />
                    <circle cx="100" cy="100" r="80" fill="none" strokeWidth="40" stroke="#f59e0b" strokeDasharray="32 513" strokeDashoffset="-269" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-gray-700">Stock</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                {stockDistribution.map((item, index) => {
                  const COLORS = ['#0d9488', '#0ea5e9', '#f59e0b'];
                  return (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: COLORS[index] }}></div>
                      <span className="text-sm text-gray-600">{item.name}</span>
                      <span className="font-bold text-gray-800">{item.value}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Répartition des Revenus</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Consultations</span>
                <span className="font-bold">65%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-teal-600 h-2 rounded-full" style={{ width: '65%' }}></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Pharmacie</span>
                <span className="font-bold">25%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '25%' }}></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Laboratoire</span>
                <span className="font-bold">10%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-orange-600 h-2 rounded-full" style={{ width: '10%' }}></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
