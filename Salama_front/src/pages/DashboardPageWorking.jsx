import { Users, Calendar, CreditCard, BarChart3, Plus, TrendingUp, DollarSign, Clock, AlertCircle, Package } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { usePersonnel } from '../contexts/PersonnelContext.jsx';
import { useEtablissement } from '../contexts/EtablissementContext.jsx';
import { useSettings } from '../contexts/SettingsContext.jsx';
import apiService from '../services/apiService.js';
import { toast } from 'sonner';
import { getConsultationStatutLabel, getPaymentStatusLabel } from '../lib/statusUtils.js';
import { useState, useEffect, useMemo } from 'react';
import PharmacyStockWidget from '../components/PharmacyStockWidget.jsx';
import React from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Filler
} from 'chart.js';
import { Spinner } from '../components/ui/Spinner.jsx';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Filler);

const DashboardPageWorking = React.memo(function DashboardPageWorking() {
  const { personnel } = usePersonnel();
  const { etablissement } = useEtablissement();
  const { devise } = useSettings();
  const [stats, setStats] = useState(null);
  const [recentConsultations, setRecentConsultations] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const monthsFr = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Aoû','Sep','Oct','Nov','Déc'];

  const formatMonth = (ym) => {
    if (!ym) return '';
    const parts = ym.split('-');
    if (parts.length >= 2) {
      return monthsFr[parseInt(parts[1]) - 1] + ' ' + parts[0];
    }
    return ym;
  };

  const chartData = useMemo(() => {
    // Toujours générer les 6 derniers mois glissants
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push(ym);
    }

    const dataMap = {};
    if (Array.isArray(monthlyStats) && monthlyStats.length > 0) {
      monthlyStats.forEach(item => {
        if (item && item.month) {
          dataMap[item.month] = {
            consultations_count: Number(item.consultations_count) || 0,
            revenue: Number(item.revenue) || 0,
          };
        }
      });
    }

    return months.map(ym => ({
      month: ym,
      consultations_count: dataMap[ym]?.consultations_count || 0,
      revenue: dataMap[ym]?.revenue || 0,
    }));
  }, [monthlyStats]);

  const revenueData = useMemo(() => ({
    labels: chartData.map(d => formatMonth(d.month)),
    datasets: [{
      label: 'Revenus',
      data: chartData.map(d => d.revenue || 0),
      borderColor: '#0d9488',
      backgroundColor: 'rgba(13, 148, 136, 0.1)',
      borderWidth: 2,
      pointBackgroundColor: '#0d9488',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.3,
      fill: true
    }]
  }), [chartData]);

  const consultationsData = useMemo(() => ({
    labels: chartData.map(d => formatMonth(d.month)),
    datasets: [{
      label: 'Consultations',
      data: chartData.map(d => d.consultations_count || 0),
      backgroundColor: 'rgba(59, 130, 246, 0.7)',
      borderColor: '#3b82f6',
      borderWidth: 1,
      borderRadius: 4,
      barPercentage: 0.6
    }]
  }), [chartData]);

  const revenueOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ctx.parsed.y.toLocaleString() + ' ' + devise
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: {
          callback: (v) => v >= 1000000 ? (v/1000000).toFixed(1)+'M' : v.toLocaleString('fr-FR')
        }
      },
      x: { grid: { display: false } }
    }
  }), [devise]);

  const consultationsOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ctx.parsed.y + ' consultation' + (ctx.parsed.y > 1 ? 's' : '')
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: { stepSize: 1 }
      },
      x: { grid: { display: false } }
    }
  }), []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const [statsResponse, consultationsResponse, monthlyResponse] = await Promise.all([
          apiService.getDashboardStats(),
          apiService.getRecentConsultations(5),
          apiService.getMonthlyStats(),
        ]);

        if (statsResponse?.success) setStats(statsResponse.data);
        if (consultationsResponse?.success) setRecentConsultations(consultationsResponse.data || []);
        if (monthlyResponse?.success) setMonthlyStats(monthlyResponse.data || []);

      } catch (err) {
        console.error('Dashboard data fetch error:', err);
        setError('Erreur de connexion au serveur');
        toast.error('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatRevenue = (revenue) => {
    if (revenue >= 1000000) {
      return `${(revenue / 1000000).toFixed(1)}M ${devise}`;
    }
    return `${Number(revenue).toLocaleString('fr-FR')} ${devise}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paye': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'non_paye': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size={32} />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        <AlertCircle className="h-6 w-6 mr-2" />
        Erreur: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-sm sm:text-base text-gray-600">Bienvenue {etablissement?.nom ? `à ${etablissement.nom}` : 'au Centre Médical Salama'}</p>
        </div>
        {/* <div className="flex gap-3">
          <Button 
            size="sm" 
            className="bg-teal-600 hover:bg-teal-700" 
            onClick={() => {
              window.location.href = '/consultations';
            }}
          >
            <Plus className="mr-2 h-4 w-4" /> 
            Nouvelle Consultation
          </Button>
        </div> */}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Patients totaux</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.total_patients || 0}</p>
                <p className="text-xs text-gray-500">+{stats?.new_patients_this_month || 0} ce mois</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Consultations</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.total_consultations || 0}</p>
                <p className="text-xs text-gray-500">+{stats?.consultations_this_month || 0} ce mois</p>
              </div>
              <div className="p-3 bg-teal-100 rounded-lg">
                <Calendar className="h-6 w-6 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenus</p>
                <p className="text-2xl font-bold text-gray-900">{formatRevenue(stats?.total_revenue || 0)}</p>
                <p className="text-xs text-gray-500">+{formatRevenue(stats?.revenue_this_month || 0)} ce mois</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Taux de paiement</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.payment_rate || 0}%</p>
                <p className="text-xs text-gray-500">{stats?.paid_consultations || 0} payées</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <CreditCard className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card> */}

        {/* Montants automatiques : tarifés au catalogue, en attente de facturation */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">À facturer</p>
                <p className="text-2xl font-bold text-gray-900">{formatRevenue(stats?.montant_a_facturer || 0)}</p>
                <p className="text-xs text-gray-500">
                  {stats?.prestations_a_facturer || 0} prestation(s) · facturé{' '}
                  {formatRevenue(stats?.montant_facture || 0)} · encaissé{' '}
                  {formatRevenue(stats?.montant_encaisse || 0)}
                </p>
              </div>
              <div className="p-3 bg-amber-100 rounded-lg">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pharmacy Stock Widget */}
      <PharmacyStockWidget stats={stats} />

      {/* Recent Consultations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-4 text-emerald-500" />
            Consultations récentes
          </CardTitle>
          <CardDescription>Les 5 dernières consultations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentConsultations.length > 0 ? (
              recentConsultations.map((consultation) => (
                <div key={consultation.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h4 className="font-medium">{consultation.patient?.nom_complet || 'Patient'}</h4>
                      <Badge className={getStatusColor(consultation.statut)}>
                        {getConsultationStatutLabel(consultation.statut)}
                      </Badge>
                      <Badge className={getPaymentStatusColor(consultation.statut_paiement)}>
                        {getPaymentStatusLabel(consultation.statut_paiement)}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {consultation.created_at ? new Date(consultation.created_at).toLocaleDateString('fr-FR') : consultation.date || '--'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {consultation.created_at ? new Date(consultation.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : consultation.heure || '--:--'}
                      </span>
                      <span className="flex items-center gap-1">
                        {/* <DollarSign className="h-4 w-4" /> */}
                        {formatRevenue(consultation.montant || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune consultation récente</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-teal-600" />
              Évolution des revenus
            </CardTitle>
            <CardDescription>Revenus mensuels des 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-56 sm:h-64 relative">
              <Line data={revenueData} options={revenueOptions} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Consultations mensuelles
            </CardTitle>
            <CardDescription>Nombre de consultations par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-56 sm:h-64 relative">
              <Bar data={consultationsData} options={consultationsOptions} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
});

export default DashboardPageWorking;
