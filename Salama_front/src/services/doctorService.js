import { apiClient } from './authService';

class DoctorService {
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
      message: response.data.message
    };
  }

  // ============= MÉDECINS =============
  
  async getDoctors(params = {}) {
    try {
      const response = await apiClient.get('/doctors', { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getDoctor(id) {
    try {
      const response = await apiClient.get(`/doctors/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createDoctor(data) {
    try {
      const response = await apiClient.post('/doctors', data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateDoctor(id, data) {
    try {
      const response = await apiClient.put(`/doctors/${id}`, data);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteDoctor(id) {
    try {
      const response = await apiClient.delete(`/doctors/${id}`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= DISPONIBILITÉS =============
  
  async getDoctorAvailability(id, date) {
    try {
      const params = date ? { date } : {};
      const response = await apiClient.get(`/doctors/${id}/availability`, { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getDoctorWeeklySchedule(id, startDate) {
    try {
      const params = startDate ? { start_date: startDate } : {};
      const response = await apiClient.get(`/doctors/${id}/weekly-schedule`, { params });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateDoctorAvailability(id, availability) {
    try {
      const response = await apiClient.put(`/doctors/${id}/availability`, { availability });
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getDoctorStatistics(id) {
    try {
      const response = await apiClient.get(`/doctors/${id}/statistics`);
      return this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============= UTILITAIRES =============
  
  // Formater les disponibilités pour l'affichage
  formatAvailability(availability) {
    if (!availability) return null;
    
    return {
      days: availability.days || [],
      startTime: availability.start_time || '09:00',
      endTime: availability.end_time || '17:00',
      maxAppointments: availability.max_appointments || 1,
      breakStart: availability.break_start || '12:00',
      breakEnd: availability.break_end || '13:00'
    };
  }

  // Vérifier si un médecin est disponible aujourd'hui
  isAvailableToday(availability) {
    if (!availability || !availability.days) return false;
    
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const dayMapping = {
      'Monday': 'Monday',
      'Tuesday': 'Tuesday', 
      'Wednesday': 'Wednesday',
      'Thursday': 'Thursday',
      'Friday': 'Friday',
      'Saturday': 'Saturday',
      'Sunday': 'Sunday'
    };
    
    return availability.days.includes(dayMapping[today]);
  }

  // Générer les créneaux disponibles pour une date
  generateAvailableSlots(availability, date) {
    if (!availability || !this.isAvailableToday(availability)) return [];
    
    const slots = [];
    const startTime = new Date(`${date} ${availability.start_time}`);
    const endTime = new Date(`${date} ${availability.end_time}`);
    const slotDuration = 30; // 30 minutes
    
    const currentTime = new Date(startTime);
    while (currentTime < endTime) {
      slots.push({
        time: currentTime.toTimeString().slice(0, 5),
        available: true,
        maxAppointments: availability.maxAppointments || 1
      });
      currentTime.setMinutes(currentTime.getMinutes() + slotDuration);
    }
    
    return slots;
  }
}

export default new DoctorService();
