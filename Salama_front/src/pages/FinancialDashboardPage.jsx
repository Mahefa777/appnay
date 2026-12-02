import { useState, useEffect } from 'react';
import apiService from '../services/apiService.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import { DollarSign, TrendingUp, PieChart, BarChart3, CreditCard, FileText, ArrowUpCircle, AlertTriangle, Clock } from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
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
import { Spinner } from '../components/ui/Spinner.jsx';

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

const PERIOD_OPTIONS = [
  { value: '30', label: '30 jours' },
  { value: '90', label: '90 jours' },
  { value: '365', label: '1 an' },
  { value: 'all', label: 'Total' },
];

export default function FinancialDashboardPage() {
  const { devise } = useSettings();
  const [stats, setStats] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [combinedStats, setCombinedStats] = useState(null);
  const [invoiceStats, setInvoiceStats] = useState(null);
  const [paymentStats, setPaymentStats] = useState(null);
  const [period, setPeriod] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const params = period !== 'all' ? { period } : {};
        const [statsRes, combinedRes, invoiceRes, paymentRes, dashboardRes] = await Promise.all([
          apiService.getAdminTransactionStats(params),
          apiService.getAdminCombinedStats(params),
          apiService.getAdminInvoiceStats(params),
          apiService.getAdminPaymentStats(params),
          apiService.getDashboardStats(),
        ]);
        if (statsRes.success) setStats(statsRes.data);
        if (combinedRes.success) setCombinedStats(combinedRes.data);
        if (invoiceRes.success) setInvoiceStats(invoiceRes.data);
        if (paymentRes.success) setPaymentStats(paymentRes.data);
        if (dashboardRes.success) setDashboardStats(dashboardRes.data);
      } catch {} finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [period]);

  const revenueList = combinedStats?.revenus_consultations || [];
  const revenueChartData = revenueList.length > 0 ? {
    labels: revenueList.map(d => formatMonth(d.mois)),
    datasets: [
      {
        label: 'Payé',
        data: revenueList.map(d => parseFloat(d.paye) || 0),
        backgroundColor: 'rgba(13, 148, 136, 0.7)',
        borderColor: '#0d9488',
        borderWidth: 1,
      },
      {
        label: 'Impayé',
        data: revenueList.map(d => parseFloat(d.impaye) || 0),
        backgroundColor: 'rgba(239, 68, 68, 0.7)',
        borderColor: '#ef4444',
        borderWidth: 1,
      },
    ],
  } : null;

  const paymentMethodsList = (() => {
    if (!paymentStats?.par_methode) return [];
    if (Array.isArray(paymentStats.par_methode)) return paymentStats.par_methode;
    if (typeof paymentStats.par_methode === 'object') {
      return Object.entries(paymentStats.par_methode).map(([method, total]) => ({ method, total }));
    }
    return [];
  })();

  const paymentMethodsData = paymentMethodsList.length > 0 && paymentMethodsList.some(d => (parseFloat(d.total) || 0) > 0) ? {
    labels: paymentMethodsList.map(d => METHOD_LABELS[d.method] || d.method),
    datasets: [{
      data: paymentMethodsList.map(d => parseFloat(d.total) || 0),
      backgroundColor: ['#0d9488', '#3b82f6', '#f59e0b', '#8b5cf6', '#10b981'],
    }],
  } : null;

  const invoiceMonthlyList = invoiceStats?.mensuel || [];
  const invoiceMonthlyData = invoiceMonthlyList.length > 0 ? {
    labels: invoiceMonthlyList.map(d => formatMonth(d.mois)),
    datasets: [
      {
        label: 'Facturé',
        data: invoiceMonthlyList.map(d => parseFloat(d.montant_total) || 0),
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderColor: '#3b82f6',
        borderWidth: 1,
      },
      {
        label: 'Encaissé',
        data: invoiceMonthlyList.map(d => parseFloat(d.montant_paye) || 0),
        backgroundColor: 'rgba(13, 148, 136, 0.7)',
        borderColor: '#0d9488',
        borderWidth: 1,
      },
    ],
  } : null;

  const invoiceStatus = invoiceStats?.par_statut;
  const statusCounts = invoiceStatus ? [
    invoiceStatus.draft || 0,
    invoiceStatus.sent || 0,
    invoiceStatus.paid || 0,
    invoiceStatus.overdue || 0,
    invoiceStatus.cancelled || 0,
  ] : [];

  const statusData = statusCounts.some(v => v > 0) ? {
    labels: ['Brouillon', 'Envoyée', 'Payée', 'En retard', 'Annulée'],
    datasets: [{
      data: statusCounts,
      backgroundColor: ['#6b7280', '#f59e0b', '#10b981', '#ef4444', '#d1d5db'],
    }],
  } : null;

  const serviceRevenue = combinedStats?.revenus_par_service;
  const serviceData = serviceRevenue && ((serviceRevenue.consultations || 0) > 0 || (serviceRevenue.analyses || 0) > 0 || (serviceRevenue.factures || 0) > 0) ? {
    labels: ['Consultations', 'Analyses', 'Factures'],
    datasets: [{
      data: [
        serviceRevenue.consultations || 0,
        serviceRevenue.analyses || 0,
        serviceRevenue.factures || 0,
      ],
      backgroundColor: ['#0d9488', '#3b82f6', '#f59e0b'],
    }],
  } : null;

  const settlementStatusData = statusData || ((() => {
    const countPaye = stats?.consultations?.count_paye || 0;
    const countImpaye = stats?.consultations?.count_impaye || 0;
    if (countPaye === 0 && countImpaye === 0) return null;
    return {
      labels: ['Payé', 'Impayé'],
      datasets: [{
        data: [countPaye, countImpaye],
        backgroundColor: ['#10b981', '#ef4444'],
      }],
    };
  })());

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
        <Spinner size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord financier</h1>
          <p className="text-sm text-gray-500 mt-1">Synthèse complète des finances du centre médical</p>
        </div>
        <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 p-1">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setPeriod(opt.value)}
              className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${period === opt.value ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={DollarSign}
          label="Revenus"
          value={`${(dashboardStats?.total_revenue || 0).toLocaleString('fr-FR')} ${devise}`}
          sub={`+${(dashboardStats?.revenue_this_month || 0).toLocaleString('fr-FR')} ${devise} ce mois`}
          color="green"
        />
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">À facturer</p>
                <p className="text-2xl font-bold text-gray-900">{(dashboardStats?.montant_a_facturer || 0).toLocaleString('fr-FR')} {devise}</p>
                <p className="text-xs text-gray-500">
                  {dashboardStats?.prestations_a_facturer || 0} prestation(s) · facturé {(dashboardStats?.montant_facture || 0).toLocaleString('fr-FR')} {devise} · encaissé {(dashboardStats?.montant_encaisse || 0).toLocaleString('fr-FR')} {devise}
                </p>
              </div>
              <div className="p-3 bg-amber-100 rounded-lg">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <StatCard
          icon={DollarSign}
          label="Revenu total"
          value={`${stats?.total_revenue?.toLocaleString('fr-FR') || '0'} ${devise}`}
          color="teal"
        />
        <StatCard
          icon={FileText}
          label="Consultations payées"
          value={stats?.consultations?.count_paye || 0}
          sub={`${stats?.consultations?.paye?.toLocaleString('fr-FR') || '0'} ${devise}`}
          color="blue"
        />
        <StatCard
          icon={ArrowUpCircle}
          label="Impayés"
          value={stats?.consultations?.count_impaye || 0}
          sub={`${stats?.consultations?.impaye?.toLocaleString('fr-FR') || '0'} ${devise}`}
          color="amber"
        />
        <StatCard
          icon={AlertTriangle}
          label="Factures en retard"
          value={stats?.overdue_invoices || 0}
          sub={`${stats?.overdue_amount?.toLocaleString('fr-FR') || '0'} ${devise}`}
          color="red"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Revenus consultations</CardTitle>
            <CardDescription>Payé vs Impayé par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 relative flex items-center justify-center">
              {revenueChartData ? <Bar data={revenueChartData} options={revenueOptions} /> : <div className="text-gray-400 text-center"><TrendingUp className="h-8 w-8 mx-auto mb-1 opacity-40" /><span className="text-xs">Aucune donnée sur cette période</span></div>}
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
              {paymentMethodsData ? <Doughnut data={paymentMethodsData} options={doughnutOptions} /> : <div className="text-gray-400 text-center"><CreditCard className="h-8 w-8 mx-auto mb-1 opacity-40" /><span className="text-xs">Aucune donnée</span></div>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> {invoiceMonthlyData ? 'Factures : encaissé vs facturé' : 'Répartition des revenus par service'}</CardTitle>
            <CardDescription>{invoiceMonthlyData ? 'Par mois' : 'Consultations, analyses et facturation'}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 relative flex items-center justify-center">
              {invoiceMonthlyData ? (
                <Bar data={invoiceMonthlyData} options={revenueOptions} />
              ) : serviceData ? (
                <Doughnut data={serviceData} options={doughnutOptions} />
              ) : (
                <div className="text-gray-400 text-center"><BarChart3 className="h-8 w-8 mx-auto mb-1 opacity-40" /><span className="text-xs">Aucune donnée</span></div>
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieChart className="h-5 w-5" /> {statusData ? 'Statut des factures' : 'Statut des règlements'}</CardTitle>
            <CardDescription>{statusData ? 'Répartition par statut de facture' : 'Proportion payé vs impayé'}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 relative flex items-center justify-center">
              {settlementStatusData ? <Doughnut data={settlementStatusData} options={doughnutOptions} /> : <div className="text-gray-400 text-center"><PieChart className="h-8 w-8 mx-auto mb-1 opacity-40" /><span className="text-xs">Aucune donnée</span></div>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
