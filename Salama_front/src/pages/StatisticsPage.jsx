import { useState, useEffect } from 'react';
import {
  Users, Calendar, DollarSign, Activity, Package, Clock,
  TrendingUp, BarChart3, PieChart, AlertCircle, ChevronDown, UserCheck
} from 'lucide-react';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Filler
} from 'chart.js';
import apiService from '../services/apiService.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Filler);

const PERIODS = [
  { value: '30', label: '30 jours' },
  { value: '90', label: '90 jours' },
  { value: '365', label: '1 an' },
  { value: 'all', label: 'Total' },
];

const monthsFr = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Aoû','Sep','Oct','Nov','Déc'];
const formatMonth = (ym) => { 
  if (!ym) return '';
  const parts = ym.split('-'); 
  if (parts.length < 2) return ym;
  return (monthsFr[parseInt(parts[1], 10) - 1] || parts[1]) + ' ' + parts[0]; 
};

const CHART_COLORS = {
  teal:   ['rgba(13,148,136,0.7)',  'rgba(13,148,136,0.08)', '#0d9488'],
  blue:   ['rgba(59,130,246,0.7)',  'rgba(59,130,246,0.1)',  '#3b82f6'],
  green:  ['rgba(34,197,94,0.7)',   'rgba(34,197,94,0.1)',   '#22c55e'],
  orange: ['rgba(249,115,22,0.7)',  'rgba(249,115,22,0.1)',  '#f97316'],
  purple: ['rgba(168,85,247,0.7)',  'rgba(168,85,247,0.1)',  '#a855f7'],
  red:    ['rgba(239,68,68,0.7)',   'rgba(239,68,68,0.1)',   '#ef4444'],
};

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg ${color.bg}`}>
            <Icon className={`h-5 w-5 ${color.text}`} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500 truncate">{label}</p>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            {sub != null && <p className="text-xs text-gray-500">{sub}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function StatisticsPage() {
  const { devise } = useSettings();
  const [period, setPeriod] = useState('all');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [consultData, setConsultData] = useState(null);
  const [revenuData, setRevenuData] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [rdvData, setRdvData] = useState(null);

  const fetchAll = async (p) => {
    setLoading(true);
    try {
      const [ov, co, re, pa, rd] = await Promise.all([
        apiService.getStatsOverview(p),
        apiService.getStatsConsultations(p),
        apiService.getStatsRevenus(p),
        apiService.getStatsPatients(p),
        apiService.getStatsRdv(p),
      ]);
      if (ov.success) setOverview(ov.data);
      if (co.success) setConsultData(co.data);
      if (re.success) setRevenuData(re.data);
      if (pa.success) setPatientData(pa.data);
      if (rd.success) setRdvData(rd.data);
    } catch (e) {
      console.error('Stats fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(period); }, [period]);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
      </div>
    );
  }

  const ov = overview || {};
  const cons = ov.consultations || {};
  const rev = ov.revenus || {};
  const pat = ov.patients || {};
  const rdvStat = ov.rdv || {};

  // ---------- Charts ----------
  const lineOpts = (fmt) => ({
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => fmt(c.parsed.y) } } },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { callback: (v) => fmt(v) } },
      x: { grid: { display: false } },
    },
  });

  const consultMonthly = Array.isArray(consultData?.mensuel) ? consultData.mensuel : [];
  const revMonthly = Array.isArray(revenuData?.mensuel) ? revenuData.mensuel : [];
  const patMonthly = Array.isArray(patientData?.mensuel) ? patientData.mensuel : [];
  const rdvMonthly = Array.isArray(rdvData?.mensuel) ? rdvData.mensuel : [];

  const hasGenderData = Array.isArray(patientData?.par_sexe) && patientData.par_sexe.some(s => (parseInt(s.total, 10) || 0) > 0);
  const hasPaymentStatusData = Boolean(
    revenuData?.statut_paiement &&
    ((revenuData.statut_paiement.paye || 0) > 0 ||
     (revenuData.statut_paiement.impaye || 0) > 0 ||
     (revenuData.statut_paiement.pending || 0) > 0)
  );
  const hasRdvData = Boolean(rdvData?.par_statut && Object.values(rdvData.par_statut).some(v => v > 0));
  const hasAgeData = Boolean(patientData?.par_age && Object.values(patientData.par_age).some(v => v > 0));

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Statistiques</h1>
          <p className="text-gray-500 text-sm">Aperçu global de l'activité</p>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                period === p.value ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard icon={Users} label="Patients" value={pat.total || 0}
          sub={`+${pat.nouveaux || 0} nouveaux`} color={{ bg: 'bg-blue-100', text: 'text-blue-600' }} />
        <StatCard icon={Calendar} label="Consultations" value={cons.total || 0}
          sub={`${cons.terminees || 0} terminées`} color={{ bg: 'bg-teal-100', text: 'text-teal-600' }} />
        <StatCard icon={DollarSign} label="Revenus" value={formatCurrency(rev.total || 0, devise)}
          sub={`${rev.taux_paiement || 0}% payé`} color={{ bg: 'bg-green-100', text: 'text-green-600' }} />
        <StatCard icon={Package} label="Médicaments" value={ov.stock?.total || 0}
          sub={`${ov.stock?.rupture || 0} en rupture`} color={{ bg: 'bg-amber-100', text: 'text-amber-600' }} />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Consultations mensuelles */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><BarChart3 className="h-4 w-4" />Consultations mensuelles</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64 relative">
              {consultMonthly.length > 0 ? (
                <Bar data={{
                  labels: consultMonthly.map(d => formatMonth(d.mois)),
                  datasets: [{
                    label: 'Terminées', data: consultMonthly.map(d => parseInt(d.terminees, 10) || 0),
                    backgroundColor: CHART_COLORS.teal[0], borderRadius: 3, barPercentage: 0.5,
                  }, {
                    label: 'En attente', data: consultMonthly.map(d => parseInt(d.en_attente, 10) || 0),
                    backgroundColor: CHART_COLORS.orange[0], borderRadius: 3, barPercentage: 0.5,
                  }]
                }} options={{
                  ...lineOpts(v => v + ''),
                  plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } } },
                  scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' } } }
                }} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-1"><BarChart3 className="h-8 w-8 opacity-40" /><span className="text-xs">Aucune donnée</span></div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Revenus mensuels */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4" />Revenus mensuels</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64 relative">
              {revMonthly.length > 0 ? (
                <Line data={{
                  labels: revMonthly.map(d => formatMonth(d.mois)),
                  datasets: [{
                    label: 'Payé',
                    data: revMonthly.map(d => parseFloat(d.paye) || 0),
                    borderColor: CHART_COLORS.teal[2],
                    backgroundColor: CHART_COLORS.teal[1],
                    tension: 0.4, fill: true, pointRadius: 3, pointHoverRadius: 5, borderWidth: 2,
                  }]
                }} options={lineOpts(v => formatCurrency(v, devise))} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-1"><TrendingUp className="h-8 w-8 opacity-40" /><span className="text-xs">Aucune donnée</span></div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Patients par sexe */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><PieChart className="h-4 w-4" />Patients par sexe</CardTitle></CardHeader>
          <CardContent>
            <div className="h-48 relative">
              {hasGenderData ? (
                <Doughnut data={{
                  labels: (patientData.par_sexe || []).map(s => s.sexe === 'M' ? 'Hommes' : s.sexe === 'F' ? 'Femmes' : s.sexe || 'Non spécifié'),
                  datasets: [{ data: (patientData.par_sexe || []).map(s => parseInt(s.total, 10) || 0),
                    backgroundColor: [CHART_COLORS.blue[0], CHART_COLORS.purple[0], '#d1d5db'],
                    borderWidth: 0,
                  }]
                }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 8, font: { size: 10 } } } } }} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-1"><Users className="h-8 w-8 opacity-40" /><span className="text-xs">Aucune donnée</span></div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Statut paiement */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><DollarSign className="h-4 w-4" />Statut paiement</CardTitle></CardHeader>
          <CardContent>
            <div className="h-48 relative">
              {hasPaymentStatusData ? (
                <Doughnut data={{
                  labels: ['Payé', 'Impayé', 'En attente'],
                  datasets: [{ data: [
                    revenuData.statut_paiement.paye || 0,
                    revenuData.statut_paiement.impaye || 0,
                    revenuData.statut_paiement.pending || 0,
                  ], backgroundColor: [CHART_COLORS.green[0], CHART_COLORS.red[0], CHART_COLORS.orange[0]], borderWidth: 0 }]
                }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 8, font: { size: 10 } } } } }} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-1"><DollarSign className="h-8 w-8 opacity-40" /><span className="text-xs">Aucune donnée</span></div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* RDV par statut */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4" />RDV par statut</CardTitle></CardHeader>
          <CardContent>
            <div className="h-48 relative">
              {hasRdvData ? (
                <Pie data={{
                  labels: Object.keys(rdvData.par_statut),
                  datasets: [{ data: Object.values(rdvData.par_statut),
                    backgroundColor: [CHART_COLORS.blue[0], CHART_COLORS.green[0], CHART_COLORS.teal[0], CHART_COLORS.red[0]],
                    borderWidth: 0,
                  }]
                }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 8, font: { size: 10 } } } } }} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-1"><Calendar className="h-8 w-8 opacity-40" /><span className="text-xs">Aucun RDV</span></div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Patients par âge */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Users className="h-4 w-4" />Patients par âge</CardTitle></CardHeader>
          <CardContent>
            <div className="h-48 relative">
              {hasAgeData ? (
                <Doughnut data={{
                  labels: Object.keys(patientData.par_age),
                  datasets: [{ data: Object.values(patientData.par_age),
                    backgroundColor: [CHART_COLORS.teal[0], CHART_COLORS.blue[0], CHART_COLORS.orange[0], CHART_COLORS.purple[0]],
                    borderWidth: 0,
                  }]
                }} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 8, font: { size: 10 } } } } }} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-1"><Users className="h-8 w-8 opacity-40" /><span className="text-xs">Aucune donnée</span></div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function formatCurrency(v, devise = 'Ar') {
  const n = parseFloat(v) || 0;
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M ' + devise;
  if (n >= 1000) return (n / 1000).toFixed(0) + 'k ' + devise;
  return n.toLocaleString() + ' ' + devise;
}
