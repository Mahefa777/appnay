import { apiClient } from './authService';

class DashboardService {
  // Gestion des erreurs générique
  handleError(error) {
    const message = error.response?.data?.message || error.message || 'Une erreur est survenue';
    const errors = error.response?.data?.errors || {};
    
    return {
      success: false,
      message,
      errors,
      status: error.response?.status
    };
  }

  // Gestion de la réponse générique
  handleResponse(response) {
    return {
      success: true,
      data: response.data.data || response.data,
      message: response.data.message,
      cached: response.data.cached || false
    };
  }

  // ============= DASHBOARD =============
  
  async getStats() {
    try {
      const response = await apiClient.get('/dashboard/stats');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMonthlyStats() {
    try {
      const response = await apiClient.get('/dashboard/monthly-stats');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async clearCache() {
    try {
      const response = await apiClient.post('/dashboard/clear-cache');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= UTILITAIRES =============
  
  // Formater les statistiques pour l'affichage
  formatStats(stats) {
    return {
      // Patients
      patientsCount: stats.patients_count || 0,
      patientsHommes: stats.patients_hommes || 0,
      patientsFemmes: stats.patients_femmes || 0,
      patientsToday: stats.patients_today || 0,
      patientsActifs: stats.patients_actifs || 0,
      
      // Médecins
      doctorsCount: stats.doctors_count || 0,
      doctorsActifs: stats.doctors_actifs || 0,
      doctorsDisponiblesAujourdHui: stats.doctors_disponibles_aujourdhui || 0,
      
      // Consultations
      consultationsCount: stats.consultations_count || 0,
      consultationsToday: stats.consultations_today || 0,
      completedConsultations: stats.completed_consultations || 0,
      pendingConsultations: stats.pending_consultations || 0,
      cancelledConsultations: stats.cancelled_consultations || 0,
      
      // Paiements
      paidConsultations: stats.paid_consultations || 0,
      unpaidConsultations: stats.unpaid_consultations || 0,
      pendingPayments: stats.pending_payments || 0,
      totalRevenue: stats.total_revenue || 0,
      monthlyRevenue: stats.monthly_revenue || 0,
      averageConsultationFee: stats.average_consultation_fee || 0,
      
      // Registre PF
      registrePfCount: stats.registre_pf_count || 0,
      registrePfToday: stats.registre_pf_today || 0,
      rdvAujourdHui: stats.rdv_aujourdhui || 0,
      rdvAvenir: stats.rdv_avenir || 0,
      rdvEnRetard: stats.rdv_en_retard || 0,
      
      // Listes
      todayConsultations: stats.today_consultations || [],
      recentConsultations: stats.recent_consultations || [],
      upcomingAppointments: stats.upcoming_appointments || []
    };
  }

  // Calculer les pourcentages pour les cartes statistiques
  calculatePercentages(stats) {
    const total = stats.consultationsCount || 1;
    
    return {
      completedPercentage: Math.round((stats.completedConsultations / total) * 100),
      pendingPercentage: Math.round((stats.pendingConsultations / total) * 100),
      cancelledPercentage: Math.round((stats.cancelledConsultations / total) * 100),
      paidPercentage: Math.round((stats.paidConsultations / total) * 100),
      unpaidPercentage: Math.round((stats.unpaidConsultations / total) * 100)
    };
  }

  // Formater les données pour les graphiques
  formatChartData(monthlyStats) {
    if (!Array.isArray(monthlyStats)) return [];
    
    return monthlyStats.map(item => ({
      month: item.month,
      consultations: item.consultations_count || 0,
      revenue: item.revenue || 0
    }));
  }

  // Obtenir les tendances (comparaison avec la période précédente)
  getTrends(currentStats, previousStats) {
    if (!previousStats) return null;
    
    return {
      patientsTrend: this.calculateTrend(currentStats.patientsCount, previousStats.patientsCount),
      consultationsTrend: this.calculateTrend(currentStats.consultationsCount, previousStats.consultations_count),
      revenueTrend: this.calculateTrend(currentStats.totalRevenue, previousStats.total_revenue)
    };
  }

  // Calculer la tendance (en pourcentage)
  calculateTrend(current, previous) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  }

  // Formater les consultations récentes pour l'affichage
  formatRecentConsultations(consultations) {
    if (!Array.isArray(consultations)) return [];
    
    return consultations.map(consultation => ({
      id: consultation.id,
      patientName: consultation.patient_name || 'Patient inconnu',
      doctorName: consultation.doctor_name || 'Non assigné',
      date: consultation.date,
      time: consultation.time,
      reason: consultation.reason || 'Consultation générale',
      status: consultation.status || 'completed',
      paymentStatus: consultation.payment_status || 'paid',
      consultationFee: consultation.consultation_fee || 0
    }));
  }

  // Formater les rendez-vous à venir
  formatUpcomingAppointments(appointments) {
    if (!Array.isArray(appointments)) return [];
    
    return appointments.map(appointment => ({
      id: appointment.id,
      patientName: appointment.patient_name || 'Patient inconnu',
      doctorName: appointment.doctor_name || 'Non assigné',
      date: appointment.date,
      time: appointment.time || '00:00',
      type: appointment.type || 'Rendez-vous'
    }));
  }

  // Obtenir les alertes importantes
  getImportantAlerts(stats) {
    const alerts = [];
    
    // Alertes sur les rendez-vous en retard
    if (stats.rdvEnRetard > 0) {
      alerts.push({
        type: 'warning',
        title: 'Rendez-vous en retard',
        message: `${stats.rdvEnRetard} rendez-vous en retard dans le registre PF`,
        icon: 'clock',
        color: 'orange'
      });
    }
    
    // Alertes sur les paiements en attente
    if (stats.pendingPayments > 0) {
      alerts.push({
        type: 'warning',
        title: 'Paiements en attente',
        message: `${stats.pendingPayments} paiements en attente de validation`,
        icon: 'credit-card',
        color: 'yellow'
      });
    }
    
    // Alertes sur les consultations du jour
    if (stats.consultationsToday > 0) {
      alerts.push({
        type: 'info',
        title: 'Consultations du jour',
        message: `${stats.consultationsToday} consultations prévues aujourd'hui`,
        icon: 'calendar',
        color: 'blue'
      });
    }
    
    return alerts;
  }

  // Rafraîchir les données du dashboard
  async refreshData() {
    try {
      // D'abord vider le cache
      await this.clearCache();
      
      // Puis récupérer les nouvelles données
      const stats = await this.getStats();
      const monthlyStats = await this.getMonthlyStats();
      
      return {
        stats: this.formatStats(stats.data),
        monthlyStats: this.formatChartData(monthlyStats.data),
        cached: false
      };
    } catch (error) {
      console.error('Erreur lors du rafraîchissement des données:', error);
      return this.handleError(error);
    }
  }
}

export default new DashboardService();
