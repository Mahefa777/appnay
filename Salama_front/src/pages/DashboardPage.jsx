import { 
  Users, 
  Calendar, 
  CreditCard, 
  BarChart3, 
  Plus,
  Package,
  TrendingUp,
  Activity,
  UserPlus,
  DollarSign,
  Clock,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { apiService } from '../services/apiService.js';
import { toast } from 'sonner';
import { useState, useEffect, useRef } from 'react';

const REVENUE_DATA = [
  { month: 'Jan', revenue: 850000 },
  { month: 'Fév', revenue: 920000 },
  { month: 'Mar', revenue: 1100000 },
  { month: 'Avr', revenue: 1200000 },
  { month: 'Mai', revenue: 1050000 },
  { month: 'Juin', revenue: 1300000 },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentConsultations, setRecentConsultations] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Refs for Chart.js charts
  const revenueChartRef = useRef(null);
  const consultationsChartRef = useRef(null);
  const patientsChartRef = useRef(null);
  const revenueInstance = useRef(null);
  const consultationsInstance = useRef(null);
  const patientsInstance = useRef(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch dashboard statistics
        const statsResponse = await apiService.getDashboardStats();
        if (statsResponse.success) {
          setStats(statsResponse.data);
        }

        // Fetch recent consultations
        const consultationsResponse = await apiService.getConsultations({ limit: 5 });
        if (consultationsResponse.success) {
          setRecentConsultations(consultationsResponse.data || []);
        }

        // Fetch monthly statistics for charts
        const monthlyResponse = await apiService.getMonthlyStats();
        if (monthlyResponse.success) {
          setMonthlyStats(monthlyResponse.data || []);
        }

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

  // Initialize Chart.js charts when data is loaded
  useEffect(() => {
    if (!loading && monthlyStats.length > 0 && window.Chart) {
      initializeCharts();
    }

    return () => {
      // Cleanup charts on unmount
      if (revenueInstance.current) revenueInstance.current.destroy();
      if (consultationsInstance.current) consultationsInstance.current.destroy();
      if (patientsInstance.current) patientsInstance.current.destroy();
    };
  }, [loading, monthlyStats]);

  const initializeCharts = () => {
    const Chart = window.Chart;
    
    // Revenue Chart
    if (revenueChartRef.current && !revenueInstance.current) {
      const ctx = revenueChartRef.current.getContext('2d');
      revenueInstance.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: monthlyStats.map(item => item.month),
          datasets: [{
            label: 'Revenus mensuels (Ar)',
            data: monthlyStats.map(item => item.revenue || 0),
            borderColor: 'rgb(20, 184, 166)',
            backgroundColor: 'rgba(20, 184, 166, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return value.toLocaleString() + ' Ar';
                }
              }
            }
          }
        }
      });
    }

    // Consultations Chart
    if (consultationsChartRef.current && !consultationsInstance.current) {
      const ctx = consultationsChartRef.current.getContext('2d');
      consultationsInstance.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: monthlyStats.map(item => item.month),
          datasets: [{
            label: 'Nombre de consultations',
            data: monthlyStats.map(item => item.consultations_count || 0),
            backgroundColor: 'rgba(59, 130, 246, 0.8)',
            borderColor: 'rgb(59, 130, 246)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1
              }
            }
          }
        }
      });
    }

    // Patients Chart
    if (patientsChartRef.current && !patientsInstance.current) {
      const ctx = patientsChartRef.current.getContext('2d');
      const patientData = monthlyStats.map(item => item.new_patients || 0);
      patientsInstance.current = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Nouveaux patients', 'Patients existants'],
          datasets: [{
            data: [
              patientData.reduce((a, b) => a + b, 0),
              Math.max(0, (stats?.total_patients || 0) - patientData.reduce((a, b) => a + b, 0))
            ],
            backgroundColor: [
              'rgba(34, 197, 94, 0.8)',
              'rgba(156, 163, 175, 0.8)'
            ],
            borderColor: [
              'rgb(34, 197, 94)',
              'rgb(156, 163, 175)'
            ],
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'bottom'
            }
          }
        }
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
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
  
  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Aucune donnée disponible
      </div>
    );
  }

  const formatRevenue = (revenue) => {
    if (revenue >= 1000000) {
      return `${(revenue / 1000000).toFixed(1)}M Ar`;
    } else if (revenue >= 1000) {
      return `${(revenue / 1000).toFixed(0)}k Ar`;
    }
    return `${revenue} Ar`;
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

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-600">Bienvenue au Centre Médical Salama</p>
        </div>
        <div className="flex gap-3">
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
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Patients totaux</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_patients || 0}</p>
                <p className="text-xs text-gray-500">+{stats.new_patients_this_month || 0} ce mois</p>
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
                <p className="text-2xl font-bold text-gray-900">{stats.total_consultations || 0}</p>
                <p className="text-xs text-gray-500">+{stats.consultations_this_month || 0} ce mois</p>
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
                <p className="text-2xl font-bold text-gray-900">{formatRevenue(stats.total_revenue || 0)}</p>
                <p className="text-xs text-gray-500">+{formatRevenue(stats.revenue_this_month || 0)} ce mois</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Taux de paiement</p>
                <p className="text-2xl font-bold text-gray-900">{stats.payment_rate || 0}%</p>
                <p className="text-xs text-gray-500">{stats.paid_consultations || 0} payées</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <CreditCard className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Évolution des revenus
            </CardTitle>
            <CardDescription>Revenus mensuels des 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            <canvas ref={revenueChartRef} width="400" height="200"></canvas>
          </CardContent>
        </Card>

        {/* Consultations Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Consultations mensuelles
            </CardTitle>
            <CardDescription>Nombre de consultations par mois</CardDescription>
          </CardHeader>
          <CardContent>
            <canvas ref={consultationsChartRef} width="400" height="200"></canvas>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patients Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Distribution des patients
            </CardTitle>
            <CardDescription>Nouveaux vs existants</CardDescription>
          </CardHeader>
          <CardContent>
            <canvas ref={patientsChartRef} width="300" height="300"></canvas>
          </CardContent>
        </Card>

        {/* Recent Consultations */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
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
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{consultation.patient?.nom_complet || 'Patient'}</h4>
                        <Badge className={getStatusColor(consultation.statut)}>
                          {consultation.statut === 'completed' ? 'Complétée' : 
                           consultation.statut === 'pending' ? 'En attente' : 'Annulée'}
                        </Badge>
                        <Badge className={getPaymentStatusColor(consultation.statut_paiement)}>
                          {consultation.statut_paiement === 'paye' ? 'Payée' : 
                           consultation.statut_paiement === 'pending' ? 'En attente' : 'Impayée'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {consultation.date_consultation}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {consultation.heure_consultation || '--:--'}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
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
      </div>
    </div>
  );
}
