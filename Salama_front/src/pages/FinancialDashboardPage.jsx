import { useState, useEffect } from 'react';
import apiService from '../services/apiService.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { DollarSign, TrendingUp, PieChart, BarChart3, CreditCard, FileText, ArrowUpCircle, AlertTriangle } from 'lucide-react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Filler, Legend);

const monthsFr = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Aoû','Sep','Oct','Nov','Déc'];
const formatMonth = (ym) => {
  if (!ym) return '';
  const [y, m] = ym.split('-');
  return monthsFr[parseInt(m) - 1] + ' ' + y;
};

const METHOD_LABELS = {
  cash: 'Espèces',
  credit_card: 'Carte bancaire',
  bank_transfer: 'Virement',
  insurance: 'Assurance',
  mobile_money: 'Mobile Money',
};

export default function FinancialDashboardPage() {
  const [stats, setStats] = useState(null);
  const [combinedStats, setCombinedStats] = useState(null);
  const [invoiceStats, setInvoiceStats] = useState(null);
  const [paymentStats, setPaymentStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [statsRes, combinedRes, invoiceRes, paymentRes] = await Promise.all([
          apiService.getAdminTransactionStats(),
          apiService.getAdminCombinedStats(),
          apiService.getAdminInvoiceStats(),
          apiService.getAdminPaymentStats(),
        ]);
        if (statsRes.success) setStats(statsRes.data);
        if (combinedRes.success) setCombinedStats(combinedRes.data);
        if (invoiceRes.success) setInvoiceStats(invoiceRes.data);
        if (paymentRes.success) setPaymentStats(paymentRes.data);
      } catch {} finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const revenueChartData = combinedStats?.revenus_consultations ? {
    labels: (combinedStats.revenus_consultations || []).map(d => formatMonth(d.mois)),
    datasets: [
      {
        label: 'Payé',
        data: (combinedStats.revenus_consultations || []).map(d => parseFloat(d.paye) || 0),
        backgroundColor: 'rgba(13, 148, 136, 0.7)',
        borderColor: '#0d9488',
        borderWidth: 1,
      },
      {
        label: 'Impayé',
        data: (combinedStats.revenus_consultations || []).map(d => parseFloat(d.impaye) || 0),
        backgroundColor: 'rgba(239, 68, 68, 0.7)',
        borderColor: '#ef4444',
        borderWidth: 1,
      },
    ],
  } : null;

  const paymentMethodsData = paymentStats?.par_methode ? {
    labels: (paymentStats.par_methode || []).map(d => METHOD_LABELS[d.method] || d.method),
    datasets: [{
      data: (paymentStats.par_methode || []).map(d => d.total),
      backgroundColor: ['#0d9488', '#3b82f6', '#f59e0b', '#8b5cf6', '#10b981'],
    }],
  } : null;

  const invoiceMonthlyData = invoiceStats?.mensuel ? {
    labels: (invoiceStats.mensuel || []).map(d => formatMonth(d.mois)),
    datasets: [
      {
        label: 'Facturé',
        data: (invoiceStats.mensuel || []).map(d => parseFloat(d.montant_total) || 0),
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderColor: '#3b82f6',
        borderWidth: 1,
      },
      {
        label: 'Encaissé',
        data: (invoiceStats.mensuel || []).map(d => parseFloat(d.montant_paye) || 0),
        backgroundColor: 'rgba(13, 148, 136, 0.7)',
        borderColor: '#0d9488',
        borderWidth: 1,
      },
    ],
  } : null;

  const statusData = invoiceStats?.par_statut ? {
    labels: ['Brouillon', 'Envoyée', 'Payée', 'En retard', 'Annulée'],
    datasets: [{
      data: [
        invoiceStats.par_statut.draft || 0,
        invoiceStats.par_statut.sent || 0,
        invoiceStats.par_statut.paid || 0,
        invoiceStats.par_statut.overdue || 0,
        invoiceStats.par_statut.cancelled || 0,
      ],
      backgroundColor: ['#6b7280', '#f59e0b', '#10b981', '#ef4444', '#d1d5db'],
    }],
  } : null;

  const revenueOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord financier</h1>
        <p className="text-sm text-gray-500 mt-1">Synthèse complète des finances du centre médical</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-teal-100"><DollarSign className="h-5 w-5 text-teal-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Revenu total</p>
              <p className="text-lg font-bold text-gray-900">{stats?.total_revenue?.toLocaleString('fr-FR') || '0'} FCFA</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100"><FileText className="h-5 w-5 text-blue-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Consultations payées</p>
              <p className="text-lg font-bold text-gray-900">{stats?.consultations?.count_paye || 0}</p>
              <p className="text-xs text-gray-400">{stats?.consultations?.paye?.toLocaleString('fr-FR') || '0'} FCFA</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100"><ArrowUpCircle className="h-5 w-5 text-amber-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Impayés</p>
              <p className="text-lg font-bold text-gray-900">{stats?.consultations?.count_impaye || 0}</p>
              <p className="text-xs text-gray-400">{stats?.consultations?.impaye?.toLocaleString('fr-FR') || '0'} FCFA</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-100"><AlertTriangle className="h-5 w-5 text-red-700" /></div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Factures en retard</p>
              <p className="text-lg font-bold text-gray-900">{stats?.overdue_invoices || 0}</p>
              <p className="text-xs text-gray-400">{stats?.overdue_amount?.toLocaleString('fr-FR') || '0'} FCFA</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Revenus consultations</CardTitle>
            <CardDescription>Payé vs Impayé par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 relative">
              {revenueChartData ? <Bar data={revenueChartData} options={revenueOptions} /> : <p className="text-gray-400 text-center pt-20">Aucune donnée</p>}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Paiements par méthode</CardTitle>
            <CardDescription>Répartition des moyens de paiement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 relative flex items-center justify-center">
              {paymentMethodsData ? <Doughnut data={paymentMethodsData} options={doughnutOptions} /> : <p className="text-gray-400">Aucune donnée</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> Factures : encaissé vs facturé</CardTitle>
            <CardDescription>Par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 relative">
              {invoiceMonthlyData ? <Bar data={invoiceMonthlyData} options={revenueOptions} /> : <p className="text-gray-400 text-center pt-20">Aucune donnée</p>}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieChart className="h-5 w-5" /> Statut des factures</CardTitle>
            <CardDescription>Répartition par statut</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 relative flex items-center justify-center">
              {statusData ? <Doughnut data={statusData} options={doughnutOptions} /> : <p className="text-gray-400">Aucune donnée</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
