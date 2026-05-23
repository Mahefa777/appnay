import { useState } from 'react';
import { BarChart3, Download, Calendar, TrendingUp, Users, CreditCard, Activity } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Input } from '../components/ui/Input.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { ExportButton } from '../components/ExportButton.jsx';

export default function ReportingPage() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // Données de statistiques simulées
  const stats = {
    totalPatients: patients.length,
    totalAppointments: appointments.length,
    totalRevenue: invoices.filter(inv => inv.status === 'payée').reduce((sum, inv) => sum + inv.total, 0),
    activePatients: patients.filter(p => p.status === 'active').length,
    lowStockItems: inventory.filter(item => item.quantity <= item.minThreshold).length,
    unpaidInvoices: invoices.filter(inv => inv.status === 'impayée').length
  };

  const generateReport = () => {
    const reportData = [
      { Métrique: 'Total Patients', Valeur: stats.totalPatients, Période: selectedPeriod },
      { Métrique: 'Patients Actifs', Valeur: stats.activePatients, Période: selectedPeriod },
      { Métrique: 'Total Rendez-vous', Valeur: stats.totalAppointments, Période: selectedPeriod },
      { Métrique: 'Revenus Totaux (MGA)', Valeur: stats.totalRevenue, Période: selectedPeriod },
      { Métrique: 'Articles en Stock Faible', Valeur: stats.lowStockItems, Période: selectedPeriod },
      { Métrique: 'Factures Impayées', Valeur: stats.unpaidInvoices, Période: selectedPeriod }
    ];

    return reportData;
  };

  const reportCards = [
    {
      title: 'Patients',
      value: stats.totalPatients,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      change: '+12%',
      changeColor: 'text-green-600'
    },
    {
      title: 'Rendez-vous',
      value: stats.totalAppointments,
      icon: Calendar,
      color: 'text-green-600',
      bg: 'bg-green-50',
      change: '+8%',
      changeColor: 'text-green-600'
    },
    {
      title: 'Revenus (MGA)',
      value: stats.totalRevenue.toLocaleString(),
      icon: CreditCard,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      change: '+15%',
      changeColor: 'text-green-600'
    },
    {
      title: 'Activité',
      value: '85%',
      icon: Activity,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      change: '+5%',
      changeColor: 'text-green-600'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reporting</h1>
          <p className="text-gray-500">Analyse des performances et rapports du centre médical.</p>
        </div>
        <div className="flex gap-2">
          <ExportButton 
            data={generateReport()}
            fileName={`Rapport_${selectedPeriod}_${new Date().toISOString().split('T')[0]}`}
            title={`Rapport ${selectedPeriod} - Centre Médical Salama`}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="border rounded p-2"
          >
            <option value="week">Semaine</option>
            <option value="month">Mois</option>
            <option value="quarter">Trimestre</option>
            <option value="year">Année</option>
            <option value="custom">Personnalisé</option>
          </select>
          
          {selectedPeriod === 'custom' && (
            <>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {reportCards.map((card, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-bold">{card.value}</p>
                  <div className={`flex items-center text-sm ${card.changeColor}`}>
                    <TrendingUp className="h-4 w-4 mr-1" />
                    {card.change}
                  </div>
                </div>
                <div className={`p-3 rounded-lg ${card.bg} ${card.color}`}>
                  <card.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Répartition des Patients
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Patients Actifs</span>
                <span className="font-semibold">{stats.activePatients}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${(stats.activePatients / stats.totalPatients) * 100}%` }}
                />
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Patients Inactifs</span>
                <span className="font-semibold">{stats.totalPatients - stats.activePatients}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gray-500 h-2 rounded-full" 
                  style={{ width: `${((stats.totalPatients - stats.activePatients) / stats.totalPatients) * 100}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              État des Factures
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Factures Payées</span>
                <span className="font-semibold">{invoices.filter(inv => inv.status === 'payée').length}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${(invoices.filter(inv => inv.status === 'payée').length / invoices.length) * 100}%` }}
                />
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Factures Impayées</span>
                <span className="font-semibold">{stats.unpaidInvoices}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-red-500 h-2 rounded-full" 
                  style={{ width: `${(stats.unpaidInvoices / invoices.length) * 100}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Alertes et Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.lowStockItems > 0 && (
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-center gap-2 text-orange-800">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span className="font-medium">{stats.lowStockItems} articles en stock faible</span>
                </div>
              </div>
            )}
            
            {stats.unpaidInvoices > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="font-medium">{stats.unpaidInvoices} factures impayées</span>
                </div>
              </div>
            )}
            
            {stats.lowStockItems === 0 && stats.unpaidInvoices === 0 && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-800">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="font-medium">Tous les indicateurs sont normaux</span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
