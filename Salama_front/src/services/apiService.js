import { apiClient } from './authService';

// Service API principal pour toutes les opérations CRUD
class ApiService {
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
    // Gérer les réponses 403 transformées par l'intercepteur
    if (response.status === 403) {
      return {
        success: false,
        message: response.data?.message || 'Accès refusé',
        status: 403,
        // Spread all fields (code, subscription_expired, support, etablissement, ends_at, etc.)
        ...(response.data || {}),
      };
    }
    
    const data = response.data;
    // Pour les endpoints qui retournent success directement (comme etablissement login)
    if (data.success !== undefined) {
      return data;
    }
    // Pour les endpoints qui encapsulent dans data
    return {
      success: true,
      data: data.data || data,
      message: data.message
    };
  }

  // ============= PATIENTS =============
  
  async getPatients(params = {}) {
    try {
      const response = await apiClient.get('/patients', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPatient(id) {
    try {
      const response = await apiClient.get(`/patients/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createPatient(data) {
    try {
      const response = await apiClient.post('/patients', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updatePatient(id, data) {
    try {
      const response = await apiClient.put(`/patients/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deletePatient(id) {
    try {
      const response = await apiClient.delete(`/patients/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPatientDossier(id) {
    try {
      const response = await apiClient.get(`/patients/${id}/dossier`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPatientStatistics() {
    try {
      const response = await apiClient.get('/patients/statistics');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async searchPatients(params = {}) {
    try {
      const response = await apiClient.get('/patients/search', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPatientAppointments(id) {
    try {
      const response = await apiClient.get(`/patients/${id}/appointments`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPatientMedicalSummary(id) {
    try {
      const response = await apiClient.get(`/patients/${id}/medical-summary`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPatientDossierMedical(id) {
    try {
      const response = await apiClient.get(`/patients/${id}/dossier-medical`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async togglePatientUrgence(id) {
    try {
      const response = await apiClient.put(`/patients/${id}/toggle-urgence`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async bulkUpdatePatients(patientIds, updates) {
    try {
      const response = await apiClient.post('/patients/bulk-update', {
        patient_ids: patientIds,
        updates: updates
      });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async exportPatients(params = {}) {
    try {
      const response = await apiClient.get('/patients/export', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= CONSULTATIONS =============
  
  async getConsultations(params = {}) {
    try {
      const response = await apiClient.get('/consultations', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getStatistiquesConsultations(params = {}) {
    try {
      const response = await apiClient.get('/consultations/statistiques', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getConsultation(id) {
    try {
      const response = await apiClient.get(`/consultations/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createConsultation(data) {
    try {
      const response = await apiClient.post('/consultations', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateConsultation(id, data) {
    try {
      const response = await apiClient.put(`/consultations/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteConsultation(id) {
    try {
      const response = await apiClient.delete(`/consultations/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getTodayConsultations() {
    try {
      const response = await apiClient.get('/consultations/today');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getConsultationsByPatient(patientId) {
    try {
      const response = await apiClient.get(`/consultations/patient/${patientId}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= ANALYSES =============
  
  async getAnalyses(params = {}) {
    try {
      const response = await apiClient.get('/analyses', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAnalyse(id) {
    try {
      const response = await apiClient.get(`/analyses/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createAnalyse(data) {
    try {
      const response = await apiClient.post('/analyses', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateAnalyse(id, data) {
    try {
      const response = await apiClient.put(`/analyses/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteAnalyse(id) {
    try {
      const response = await apiClient.delete(`/analyses/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateAnalyseStatut(id, statut) {
    try {
      const response = await apiClient.put(`/analyses/${id}/statut`, { statut });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async addAnalyseResultat(id, resultat) {
    try {
      const response = await apiClient.post(`/analyses/${id}/resultat`, { resultat });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAnalysesByPatient(patientId) {
    try {
      const response = await apiClient.get(`/analyses/patient/${patientId}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= TRAITEMENTS =============
  
  async getTraitements(params = {}) {
    try {
      const response = await apiClient.get('/traitements', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getTraitement(id) {
    try {
      const response = await apiClient.get(`/traitements/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createTraitement(data) {
    try {
      const response = await apiClient.post('/traitements', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateTraitement(id, data) {
    try {
      const response = await apiClient.put(`/traitements/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteTraitement(id) {
    try {
      const response = await apiClient.delete(`/traitements/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async markTraitementAsFait(id) {
    try {
      const response = await apiClient.put(`/traitements/${id}/fait`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getTraitementsActifs() {
    try {
      const response = await apiClient.get('/traitements/actifs');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getTraitementsByPatient(patientId) {
    try {
      const response = await apiClient.get(`/traitements/patient/${patientId}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getTraitementSignesVitauxHistory(traitementId) {
    try {
      const response = await apiClient.get(`/traitements/${traitementId}/signes-vitaux`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async addTraitementSignesVitaux(traitementId, data) {
    try {
      const response = await apiClient.post(`/traitements/${traitementId}/signes-vitaux`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  /** Corrige une prise de constantes déjà enregistrée (heure et valeurs). */
  async updateTraitementSigneVital(traitementId, signeId, data) {
    try {
      const response = await apiClient.put(`/traitements/${traitementId}/signes-vitaux/${signeId}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  /** Annule une prise de constantes (mauvais test, doublon de saisie). */
  async deleteTraitementSigneVital(traitementId, signeId) {
    try {
      const response = await apiClient.delete(`/traitements/${traitementId}/signes-vitaux/${signeId}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getStatistiquesTraitements() {
    try {
      const response = await apiClient.get('/traitements/statistiques');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= MÉDICAMENTS =============
  
  async getMedicaments(params = {}) {
    try {
      const response = await apiClient.get('/medicaments', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMedicament(id) {
    try {
      const response = await apiClient.get(`/medicaments/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createMedicament(data) {
    try {
      const response = await apiClient.post('/medicaments', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateMedicament(id, data) {
    try {
      const response = await apiClient.put(`/medicaments/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteMedicament(id) {
    try {
      const response = await apiClient.delete(`/medicaments/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMedicamentsStockAlerte() {
    try {
      const response = await apiClient.get('/medicaments/stock-alerte');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateMedicamentStock(id, stock) {
    try {
      const response = await apiClient.put(`/medicaments/${id}/stock`, { stock });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async searchMedicaments(query) {
    try {
      const response = await apiClient.get('/medicaments/search', { params: { q: query } });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMedicamentsStatistics() {
    try {
      const response = await apiClient.get('/medicaments/statistics');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= RENDEZ-VOUS =============

  async getNotifications() {
    try {
      const response = await apiClient.get('/notifications');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getRdv(params = {}) {
    try {
      const response = await apiClient.get('/rdv', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getRdvAgenda(params = {}) {
    try {
      const response = await apiClient.get('/rdv/agenda', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createRdv(data) {
    try {
      const response = await apiClient.post('/rdv', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateRdv(id, data) {
    try {
      const response = await apiClient.put(`/rdv/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteRdv(id) {
    try {
      const response = await apiClient.delete(`/rdv/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async confirmRdv(id) {
    try {
      const response = await apiClient.put(`/rdv/${id}/confirm`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async cancelRdv(id) {
    try {
      const response = await apiClient.put(`/rdv/${id}/cancel`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async completeRdv(id) {
    try {
      const response = await apiClient.put(`/rdv/${id}/complete`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateRdvStatut(id, statut, commentaire = null) {
    try {
      const response = await apiClient.put(`/rdv/${id}/statut`, { statut, commentaire });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async sendRdvToWaitingRoom(id, commentaire = null) {
    try {
      const response = await apiClient.put(`/rdv/${id}/waiting-room`, { commentaire });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async markRdvAbsent(id, commentaire = null) {
    try {
      const response = await apiClient.put(`/rdv/${id}/absent`, { commentaire });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getRdvStats(period = 'month') {
    try {
      const response = await apiClient.get('/rdv/stats', { params: { period } });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getRdvSalles() {
    try {
      const response = await apiClient.get('/rdv/salles');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= STATISTIQUES =============
  
  async getStatsOverview(period = '30') {
    try {
      const response = await apiClient.get('/stats/overview', { params: { period } });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getStatsConsultations(period = '30') {
    try {
      const response = await apiClient.get('/stats/consultations', { params: { period } });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getStatsRevenus(period = '30') {
    try {
      const response = await apiClient.get('/stats/revenus', { params: { period } });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getStatsPatients(period = '30') {
    try {
      const response = await apiClient.get('/stats/patients', { params: { period } });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getStatsRdv(period = '30') {
    try {
      const response = await apiClient.get('/stats/rdv', { params: { period } });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= DASHBOARD =============
  
  async getDashboardStats() {
    try {
      const response = await apiClient.get('/dashboard/stats', {
        params: { nocache: 1 }
      });
      const result = this.handleResponse(response);
      const stats = result.data?.data || result.data || {};

      return {
        ...result,
        data: {
          ...stats,
          total_patients: Number(stats.total_patients ?? stats.patients_count ?? 0),
          total_consultations: Number(stats.total_consultations ?? stats.consultations_count ?? 0),
          total_revenue: Number(stats.total_revenue ?? stats.revenue ?? 0),
          new_patients_this_month: Number(stats.new_patients_this_month ?? stats.monthly_patients ?? 0),
          consultations_this_month: Number(stats.consultations_this_month ?? stats.monthly_consultations ?? 0),
          revenue_this_month: Number(stats.revenue_this_month ?? stats.monthly_revenue ?? 0),
          payment_rate: Number(stats.payment_rate ?? 0),
          paid_consultations: Number(stats.paid_consultations ?? 0),
        }
      };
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

  async getRecentConsultations(limit = 5) {
    try {
      const response = await apiClient.get('/consultations', { 
        params: { limit, sort_by: 'created_at', sort_order: 'desc' } 
      });
      const data = response.data;
      if (data.success && data.data) {
        return { success: true, data: data.data.data || data.data };
      }
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= EXPORT PDF =============
  
  async exportPatientDossier(id) {
    try {
      const response = await apiClient.get(`/export/patients/${id}/dossier`, {
        responseType: 'blob'
      });
      
      // Créer un URL pour le blob et télécharger le fichier
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `dossier-patient-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async exportConsultationOrdonnance(id) {
    try {
      const response = await apiClient.get(`/export/consultations/${id}/ordonnance`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ordonnance-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ===== MEDICINES =====

  async getMedicines(params = {}) {
    try {
      const response = await apiClient.get('/medicines', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMedicine(id) {
    try {
      const response = await apiClient.get(`/medicines/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createMedicine(data) {
    try {
      const response = await apiClient.post('/medicines', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateMedicine(id, data) {
    try {
      const response = await apiClient.put(`/medicines/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteMedicine(id) {
    try {
      const response = await apiClient.delete(`/medicines/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getStatistiquesMedicines() {
    try {
      const response = await apiClient.get('/medicines/statistiques');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMedicineStockMovements(id) {
    try {
      const response = await apiClient.get(`/medicines/${id}/movements`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Historique GLOBAL des mouvements de médicaments (tous les produits)
  async getAllMedicineStockMovements(params = {}) {
    try {
      const response = await apiClient.get('/medicines/movements', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMedicineCategories() {
    try {
      const response = await apiClient.get('/medicines/categories');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ===== ETABLISSEMENT AUTH =====

  async loginEtablissement(data) {
    try {
      const response = await apiClient.post('/etablissement/login', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async loginEtablissementWithCode(code) {
    try {
      const response = await apiClient.post('/etablissement/login-with-code', { code });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createEtablissement(data) {
    try {
      const response = await apiClient.post('/etablissement/create', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async verifyEtablissementToken(token) {
    // Le drapeau « deconnexion forcee » est vide au chargement de la page (voir
    // etablissementSession.js). On ne court-circuite plus la verification ici :
    // renvoyer success:false sans interroger le serveur faisait effacer
    // l'etablissement memorise sur l'appareil a chaque ouverture.
    if (!token) {
      return { success: false, code: 'NO_TOKEN' };
    }

    try {
      const response = await apiClient.get('/etablissement/verify-token', {
        headers: { 'X-Etablissement-Token': token },
        // Accepter les 403 comme des réponses normales pour éviter les logs d'erreur
        validateStatus: (status) => status < 500
      });
      
      // Vérifier si la réponse indique une erreur (success: false)
      const data = response.data;
      if (data.success === false) {
        // Si c'est un FORCED_LOGOUT, déclencher l'événement directement sans lancer d'erreur
        if (data.code === 'FORCED_LOGOUT') {
          localStorage.setItem('forced_logout_in_progress', 'true');
          const forcedLogoutEvent = new CustomEvent('forcedLogout', {
            detail: {
              reason: data.message || 'Votre établissement a été modifié par un administrateur'
            }
          });
          window.dispatchEvent(forcedLogoutEvent);
          // Retourner une réponse sans erreur pour éviter l'affichage dans la console
          return { success: false, code: 'FORCED_LOGOUT' };
        }
        
        // Pour les autres erreurs, lancer une erreur normale
        const error = new Error(data.message || 'Erreur de vérification du token');
        error.response = {
          status: response.status || 403,
          data: data
        };
        throw error;
      }
      
      return this.handleResponse(response);
    } catch (error) {
      // Si c'est une erreur 403 avec code FORCED_LOGOUT, déclencher l'événement directement
      if (error.response?.status === 403 && error.response?.data?.code === 'FORCED_LOGOUT') {
        localStorage.setItem('forced_logout_in_progress', 'true');
        const forcedLogoutEvent = new CustomEvent('forcedLogout', {
          detail: {
            reason: error.response.data.message || 'Votre établissement a été modifié par un administrateur'
          }
        });
        window.dispatchEvent(forcedLogoutEvent);
        // Retourner une réponse sans erreur pour éviter l'affichage dans la console
        return { success: false, code: 'FORCED_LOGOUT' };
      }
      
      return this.handleError(error);
    }
  }

  async getModulesAutorises() {
    try {
      const response = await apiClient.get('/etablissement/modules');
      return this.handleResponse(response);
    } catch (error) {
      return { success: false, modules: [], plan: 'Standard' };
    }
  }

  // ===== GESTION ÉTABLISSEMENTS (Super Admin) =====

  async getEtablissements(params = {}) {
    try {
      const response = await apiClient.get('/admin/etablissements', { params });
      return this.handleResponse(response);
    } catch (error) { return this.handleError(error); }
  }

  async getEtablissement(id) {
    try {
      const response = await apiClient.get(`/admin/etablissements/${id}`);
      return this.handleResponse(response);
    } catch (error) { return this.handleError(error); }
  }

  async createAdminEtablissement(data) {
    try {
      const response = await apiClient.post('/admin/etablissements', data);
      return this.handleResponse(response);
    } catch (error) { return this.handleError(error); }
  }

  async updateEtablissement(id, data) {
    try {
      const response = await apiClient.put(`/admin/etablissements/${id}`, data);
      return this.handleResponse(response);
    } catch (error) { return this.handleError(error); }
  }

  async toggleEtablissementActive(id) {
    try {
      const response = await apiClient.put(`/admin/etablissements/${id}/toggle-active`);
      return this.handleResponse(response);
    } catch (error) { return this.handleError(error); }
  }

  async resetEtablissementPassword(id, data) {
    try {
      const response = await apiClient.put(`/admin/etablissements/${id}/reset-password`, data);
      return this.handleResponse(response);
    } catch (error) { return this.handleError(error); }
  }

  // Suppression DÉFINITIVE d'un établissement (+ personnel et patients liés).
  // confirm=true est exigé par le backend : sans lui l'API renvoie 428
  // avec le détail de l'impact pour affichage dans la boîte de confirmation.
  async deleteEtablissement(id, confirm = true) {
    try {
      const response = await apiClient.delete(`/admin/etablissements/${id}`, {
        params: { confirm: confirm ? 1 : 0 },
      });
      return this.handleResponse(response);
    } catch (error) { return this.handleError(error); }
  }

  async registerPersonnel(data) {
    try {
      const response = await apiClient.post('/personnel/register', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async loginPersonnel({ identifiant, password }) {
    try {
      const response = await apiClient.post('/personnel/login', { identifiant, password });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async verifyPersonnelToken(token) {
    try {
      const config = token ? { headers: { 'Authorization': `Bearer ${token}` } } : {};
      const response = await apiClient.get('/personnel/me', {
        ...config,
        validateStatus: (status) => status < 500
      });
      return response.data;
    } catch (error) {
      return { success: false, message: error.message || 'Erreur lors de la vérification de la session' };
    }
  }

  async refreshPersonnelToken() {
    try {
      const response = await apiClient.post('/personnel/refresh');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async logoutPersonnel() {
    try {
      const response = await apiClient.post('/personnel/logout');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= PERSONNEL =============
  
  async getStaff(params = {}) {
    try {
      const response = await apiClient.get('/staff', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async searchStaff(query) {
    try {
      const response = await apiClient.get('/staff/search', { 
        params: { q: query } 
      });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ===== REGISTRE CPN/ECHO (unifié) =====
  async getRegistreCpnEcho(params = {}) {
    try {
      const response = await apiClient.get('/registre-cpn-echo', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createRegistreCpnEcho(data) {
    try {
      const response = await apiClient.post('/registre-cpn-echo', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateRegistreCpnEcho(id, data) {
    try {
      const response = await apiClient.put(`/registre-cpn-echo/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteRegistreCpnEcho(id) {
    try {
      const response = await apiClient.delete(`/registre-cpn-echo/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getStatistiquesCpnEcho() {
    try {
      const response = await apiClient.get('/registre-cpn-echo/statistiques');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAlertesCpnEcho() {
    try {
      const response = await apiClient.get('/registre-cpn-echo/alertes');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ===== MATÉRIEL (équipements médicaux) =====
  async getMateriel(params = {}) {
    try {
      const response = await apiClient.get('/materiel', { params });
      // Laravel paginate() renvoie { data:[...], last_page, total, ... }
      // Selon la config du backend, soit dans response.data directement, soit dans response.data.data
      const payload = response.data;
      // Si le payload a lui-même une prop "data" qui est un tableau → wrapper double
      const paginatedData = Array.isArray(payload.data)
        ? payload          // response.data = { data:[...], last_page, total }
        : (payload.data ?? payload); // response.data.data = { data:[...], last_page, total }
      return {
        success: true,
        data: paginatedData,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createMateriel(data) {
    try {
      const response = await apiClient.post('/materiel', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateMateriel(id, data) {
    try {
      const response = await apiClient.put(`/materiel/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteMateriel(id) {
    try {
      const response = await apiClient.delete(`/materiel/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMaterielCategories() {
    try {
      const response = await apiClient.get('/materiel/categories');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMaterielStatistiques() {
    try {
      const response = await apiClient.get('/materiel/statistiques');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ===== ANALYSES REGISTRE =====
  async getAnalysesRegistre(params = {}) {
    try {
      const response = await apiClient.get('/analyses-registre', { params });
      const payload = response.data;
      const paginatedData = Array.isArray(payload.data)
        ? payload
        : (payload.data ?? payload);
      return {
        success: true,
        data: paginatedData,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createAnalyseRegistre(data) {
    try {
      const response = await apiClient.post('/analyses-registre', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateAnalyseRegistre(id, data) {
    try {
      const response = await apiClient.put(`/analyses-registre/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteAnalyseRegistre(id) {
    try {
      const response = await apiClient.delete(`/analyses-registre/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAnalysesRegistreStats() {
    try {
      const response = await apiClient.get('/analyses-registre/statistiques');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= MÉTHODES GÉNÉRIQUES =============
  
  async get(endpoint, params = {}) {
    try {
      const response = await apiClient.get(endpoint, { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async post(endpoint, data = {}) {
    try {
      const response = await apiClient.post(endpoint, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async put(endpoint, data = {}) {
    try {
      const response = await apiClient.put(endpoint, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async delete(endpoint) {
    try {
      const response = await apiClient.delete(endpoint);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= UTILISATEURS (Admin) =============

  async getUtilisateurs(params = {}) {
    try {
      const response = await apiClient.get('/admin/utilisateurs', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getUtilisateur(id) {
    try {
      const response = await apiClient.get(`/admin/utilisateurs/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createUtilisateur(data) {
    try {
      const response = await apiClient.post('/admin/utilisateurs', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateUtilisateur(id, data) {
    try {
      const response = await apiClient.put(`/admin/utilisateurs/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteUtilisateur(id) {
    try {
      const response = await apiClient.delete(`/admin/utilisateurs/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateUtilisateurRole(id, role) {
    try {
      const response = await apiClient.put(`/admin/utilisateurs/${id}/role`, { role });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async toggleUtilisateurActif(id) {
    try {
      const response = await apiClient.put(`/admin/utilisateurs/${id}/actif`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async resetUtilisateurPassword(id, data) {
    try {
      const response = await apiClient.put(`/admin/utilisateurs/${id}/reset-password`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= CODES D'INVITATION ÉTABLISSEMENT (Admin) =============

  async getInvitationCodes(params = {}) {
    try {
      const response = await apiClient.get('/admin/invitation-codes', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createInvitationCode(data) {
    try {
      const response = await apiClient.post('/admin/invitation-codes', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async toggleInvitationCode(id) {
    try {
      const response = await apiClient.put(`/admin/invitation-codes/${id}/toggle`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteInvitationCode(id) {
    try {
      const response = await apiClient.delete(`/admin/invitation-codes/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= PARAMÈTRES CENTRE (Admin) =============

  async getParametresCentre() {
    try {
      const response = await apiClient.get('/admin/parametres');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateParametresCentre(data) {
    try {
      const response = await apiClient.put('/admin/parametres', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getCentreInfo() {
    try {
      const response = await apiClient.get('/admin/parametres/centre-info');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async uploadLogoParametres(file) {
    try {
      const formData = new FormData();
      formData.append('logo', file);
      const response = await apiClient.post('/admin/parametres/upload-logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= PARAMÈTRES GLOBAUX DU SYSTÈME (SuperAdmin) =============

  async getSuperadminSettings() {
    try {
      const response = await apiClient.get('/admin/settings');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateSuperadminSettings(data) {
    try {
      const response = await apiClient.put('/admin/settings', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async uploadSuperadminLogo(file) {
    try {
      const formData = new FormData();
      formData.append('logo', file);
      const response = await apiClient.post('/admin/settings/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= INFORMATIONS PUBLIQUES DE LA PLATEFORME (Support, Contact) =============

  async getPlatformInfo() {
    try {
      const response = await apiClient.get('/platform/info');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }



  async getAdminTransactions(params = {}) {
    try {
      const response = await apiClient.get('/admin/transactions', { params });
      const payload = response.data;
      const paginatedData = payload.data
        ? { data: payload.data, pagination: payload.pagination }
        : { data: payload, pagination: null };
      return {
        success: payload.success !== false,
        ...paginatedData,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAdminTransactionStats(params = {}) {
    try {
      const response = await apiClient.get('/admin/transactions/stats', { params });
      const payload = response.data;
      return {
        success: payload.success !== false,
        data: payload.data || payload,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAdminInvoiceStats(params = {}) {
    try {
      const response = await apiClient.get('/admin/transactions/invoice-stats', { params });
      const payload = response.data;
      return {
        success: payload.success !== false,
        data: payload.data || payload,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAdminPaymentStats(params = {}) {
    try {
      const response = await apiClient.get('/admin/transactions/payment-stats', { params });
      const payload = response.data;
      return {
        success: payload.success !== false,
        data: payload.data || payload,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAdminCombinedStats(params = {}) {
    try {
      const response = await apiClient.get('/admin/transactions/combined-stats', { params });
      const payload = response.data;
      return {
        success: payload.success !== false,
        data: payload.data || payload,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getAdminInvoiceDetail(id) {
    try {
      const response = await apiClient.get(`/admin/transactions/invoices/${id}`);
      const payload = response.data;
      return {
        success: payload.success !== false,
        data: payload.data || payload,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateTransactionPaymentStatus(id, { type, statut }) {
    try {
      const response = await apiClient.patch(`/admin/transactions/${id}/payment-status`, {
        type,
        statut,
      });
      const payload = response.data;
      return {
        success: payload.success !== false,
        data: payload.data || payload,
        message: payload.message,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= GLOBAL SEARCH =============

  async globalSearch(params = {}) {
    try {
      const response = await apiClient.get('/search', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= PAYMENTS =============

  async getPayments(params = {}) {
    try {
      const response = await apiClient.get('/payments', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPayment(id) {
    try {
      const response = await apiClient.get(`/payments/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createPayment(data) {
    try {
      const response = await apiClient.post('/payments', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deletePayment(id) {
    try {
      const response = await apiClient.delete(`/payments/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= INSURANCES =============

  async getInsurances(params = {}) {
    try {
      const response = await apiClient.get('/insurances', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getInsurance(id) {
    try {
      const response = await apiClient.get(`/insurances/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createInsurance(data) {
    try {
      const response = await apiClient.post('/insurances', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateInsurance(id, data) {
    try {
      const response = await apiClient.put(`/insurances/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteInsurance(id) {
    try {
      const response = await apiClient.delete(`/insurances/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= PATIENT INSURANCES =============

  async getPatientInsurances(params = {}) {
    try {
      const response = await apiClient.get('/patient-insurances', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createPatientInsurance(data) {
    try {
      const response = await apiClient.post('/patient-insurances', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updatePatientInsurance(id, data) {
    try {
      const response = await apiClient.put(`/patient-insurances/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deletePatientInsurance(id) {
    try {
      const response = await apiClient.delete(`/patient-insurances/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= FILE D'ATTENTE (WAITING QUEUE) =============
  async getWaitingQueues(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      const response = await apiClient.get(`/waiting-queues${query ? `?${query}` : ''}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async addPatientToQueue(data) {
    try {
      const response = await apiClient.post('/waiting-queues', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateQueueStatus(id, status) {
    try {
      const response = await apiClient.put(`/waiting-queues/${id}/status`, { status });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async removePatientFromQueue(id) {
    try {
      const response = await apiClient.delete(`/waiting-queues/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= SESSIONS DE SOINS (CARE SESSIONS) =============

  async getCareSessions(params = {}) {
    try {
      const response = await apiClient.get('/care-sessions', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getCareSession(id) {
    try {
      const response = await apiClient.get(`/care-sessions/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getCareSessionTimeline(id) {
    try {
      const response = await apiClient.get(`/care-sessions/${id}/timeline`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createCareSession(patientId) {
    try {
      const response = await apiClient.post('/care-sessions', { patient_id: patientId });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async markCareSessionReadyToBill(id) {
    try {
      const response = await apiClient.post(`/care-sessions/${id}/ready-to-bill`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async closeCareSession(id) {
    try {
      const response = await apiClient.post(`/care-sessions/${id}/close`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async cancelCareSession(id, reason) {
    try {
      const response = await apiClient.post(`/care-sessions/${id}/cancel`, { reason });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async generateInvoiceFromSession(sessionId, data = {}) {
    try {
      const response = await apiClient.post(`/care-sessions/${sessionId}/generate-invoice`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteCareSession(id) {
    try {
      const response = await apiClient.delete(`/care-sessions/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= CATALOGUE & TARIFS (ADMIN/GÉRANT) =============

  async getBillingCatalog() {
    try {
      const response = await apiClient.get('/billing/catalog');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createBillingService(data) {
    try {
      const response = await apiClient.post('/billing/catalog', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateBillingService(id, data) {
    try {
      const response = await apiClient.put(`/billing/catalog/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateBillingServicePrice(id, price, reason = '') {
    try {
      const response = await apiClient.patch(`/billing/catalog/${id}/price`, { price, reason });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async toggleBillingServiceStatus(id) {
    try {
      const response = await apiClient.patch(`/billing/catalog/${id}/status`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteBillingService(id) {
    try {
      const response = await apiClient.delete(`/billing/catalog/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= FACTURES & RÈGLEMENTS =============

  async getInvoice(id) {
    try {
      const response = await apiClient.get(`/invoices/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async issueInvoice(id) {
    try {
      const response = await apiClient.post(`/invoices/${id}/issue`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async cancelInvoice(id, reason) {
    try {
      const response = await apiClient.post(`/invoices/${id}/cancel`, { reason });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async recordInvoicePayment(invoiceId, paymentData) {
    try {
      const response = await apiClient.post(`/invoices/${invoiceId}/payments`, paymentData);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async voidPayment(paymentId, reason) {
    try {
      const response = await apiClient.post(`/payments/${paymentId}/void`, { reason });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= AUDIT FINANCIER =============

  async getFinancialAuditLogs(params = {}) {
    try {
      const response = await apiClient.get('/financial-audit-logs', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= PRESCRIPTIONS / ORDONNANCES =============

  async getPrescriptions(params = {}) {
    try {
      const response = await apiClient.get('/prescriptions', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getPrescription(id) {
    try {
      const response = await apiClient.get(`/prescriptions/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createPrescription(data) {
    try {
      const response = await apiClient.post('/prescriptions', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updatePrescription(id, data) {
    try {
      const response = await apiClient.put(`/prescriptions/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deletePrescription(id) {
    try {
      const response = await apiClient.delete(`/prescriptions/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= UTILITAIRES =============

  async healthCheck() {
    try {
      const response = await apiClient.get('/health');
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }
}

// Créer une instance singleton du service API
const apiService = new ApiService();

export { apiService };
export default apiService;