import axios from 'axios';
import { dispatchRedirectToLogin } from './authEvents';

// Configuration de l'API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

// Créer une instance axios avec configuration par défaut
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification + établissement
api.interceptors.request.use(
  (config) => {
    const isSuperAdminRoute =
      config.url?.startsWith('/admin/') ||
      (typeof window !== 'undefined' && window.location.pathname.startsWith('/tritor52'));

    let token;
    if (isSuperAdminRoute) {
      token = localStorage.getItem('jwt_token');
    } else {
      token = localStorage.getItem('personnel_token');
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Ajouter automatiquement l'ID de l'établissement depuis localStorage
    const etabData = localStorage.getItem('etablissement_data');
    if (etabData) {
      try {
        const etab = JSON.parse(etabData);
        if (etab?.id) {
          config.headers['X-Etablissement-Id'] = etab.id;
        }
        if (etab?.token_permanent) {
          config.headers['X-Etablissement-Token'] = etab.token_permanent;
        }
      } catch (e) {}
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      const isSuperAdmin =
        error.config?.url?.startsWith('/admin/') ||
        (typeof window !== 'undefined' && window.location.pathname.startsWith('/tritor52'));

      if (isSuperAdmin) {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user');
        localStorage.removeItem('super_admin_token');
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('super_admin_token');
        }
      } else {
        localStorage.removeItem('personnel_token');
        localStorage.removeItem('personnel_data');
      }
      dispatchRedirectToLogin();
    }
    // Quand un module n'est pas inclus dans l'abonnement, notifier le contexte
    // pour que la sidebar le masque immédiatement
    if (error.response?.status === 403) {
      const data = error.response?.data;
      if (error.response?.status === 503 && data?.maintenance) {
        window.dispatchEvent(new CustomEvent('platform:maintenance', { detail: data }));
      }
      if (data?.code === 'MODULE_NOT_INCLUDED' && data?.module_key) {
        window.dispatchEvent(new CustomEvent('module:blocked', {
          detail: { moduleKey: data.module_key }
        }));
      }
      if (data?.code === 'LIMIT_EXCEEDED' || data?.code === 'STAFF_LIMIT_EXCEEDED') {
        window.dispatchEvent(new CustomEvent('limitExceeded', {
          detail: data
        }));
      }
      // Abonnement expiré au-delà de la période de grâce → déconnexion forcée immédiate
      if (data?.code === 'SUBSCRIPTION_EXPIRED' && data?.force_logout === true) {
        window.dispatchEvent(new CustomEvent('forcedLogout', {
          detail: {
            reason: data?.message || 'Votre abonnement a expiré. Veuillez vous réabonner pour continuer.'
          }
        }));
        // Résoudre comme une réponse normale pour éviter les logs d'erreur non gérés
        return Promise.resolve(error.response);
      }
    }
    return Promise.reject(error);
  }
);

// Services API
export const apiService = {
  // Patients
  patients: {
    getAll: (params = {}) => api.get('/patients', { params }),
    getById: (id) => api.get(`/patients/${id}`),
    create: (data) => api.post('/patients', data),
    update: (id, data) => api.put(`/patients/${id}`, data),
    delete: (id) => api.delete(`/patients/${id}`),
    toggleUrgence: (id) => api.put(`/patients/${id}/toggle-urgence`),
  },

  // Rendez-vous
  appointments: {
    getAll: () => api.get('/appointments'),
    getById: (id) => api.get(`/appointments/${id}`),
    create: (data) => api.post('/appointments', data),
    update: (id, data) => api.put(`/appointments/${id}`, data),
    delete: (id) => api.delete(`/appointments/${id}`),
    getByPatient: (patientId) => api.get(`/appointments/patient/${patientId}`),
  },

  // Docteurs
  doctors: {
    getAll: () => api.get('/doctors'),
    getById: (id) => api.get(`/doctors/${id}`),
    create: (data) => api.post('/doctors', data),
    update: (id, data) => api.put(`/doctors/${id}`, data),
    delete: (id) => api.delete(`/doctors/${id}`),
  },

  // Services médicaux
  services: {
    getAll: () => api.get('/services'),
    getById: (id) => api.get(`/services/${id}`),
    create: (data) => api.post('/services', data),
    update: (id, data) => api.put(`/services/${id}`, data),
    delete: (id) => api.delete(`/services/${id}`),
  },

  // Factures
  invoices: {
    getAll: () => api.get('/invoices'),
    getById: (id) => api.get(`/invoices/${id}`),
    create: (data) => api.post('/invoices', data),
    update: (id, data) => api.put(`/invoices/${id}`, data),
    delete: (id) => api.delete(`/invoices/${id}`),
    getByPatient: (patientId) => api.get(`/invoices/patient/${patientId}`),
  },

  // Consultations
  consultations: {
    getAll: () => api.get('/consultations'),
    getById: (id) => api.get(`/consultations/${id}`),
    create: (data) => api.post('/consultations', data),
    update: (id, data) => api.put(`/consultations/${id}`, data),
    delete: (id) => api.delete(`/consultations/${id}`),
    getByPatient: (patientId) => api.get(`/consultations/patient/${patientId}`),
    getByDoctor: (doctorId) => api.get(`/consultations/doctor/${doctorId}`),
    getByDateRange: (startDate, endDate) => api.get('/consultations/date-range', { 
      params: { start_date: startDate, end_date: endDate } 
    }),
  },

  // Dashboard
  dashboard: {
    getStats: () => api.get('/dashboard/stats'),
  },

  // Prescriptions
  prescriptions: {
    getAll: () => api.get('/prescriptions'),
    getById: (id) => api.get(`/prescriptions/${id}`),
    create: (data) => api.post('/prescriptions', data),
    update: (id, data) => api.put(`/prescriptions/${id}`, data),
    delete: (id) => api.delete(`/prescriptions/${id}`),
  },

  // Signes vitaux
  vitalSigns: {
    getAll: () => api.get('/vital-signs'),
    getById: (id) => api.get(`/vital-signs/${id}`),
    create: (data) => api.post('/vital-signs', data),
    update: (id, data) => api.put(`/vital-signs/${id}`, data),
    delete: (id) => api.delete(`/vital-signs/${id}`),
  },

  // Tests de laboratoire
  laboratoryTests: {
    getAll: () => api.get('/laboratory-tests'),
    getById: (id) => api.get(`/laboratory-tests/${id}`),
    create: (data) => api.post('/laboratory-tests', data),
    update: (id, data) => api.put(`/laboratory-tests/${id}`, data),
    delete: (id) => api.delete(`/laboratory-tests/${id}`),
  },

  // Diagnostics
  diagnoses: {
    getAll: () => api.get('/diagnoses'),
    getById: (id) => api.get(`/diagnoses/${id}`),
    create: (data) => api.post('/diagnoses', data),
    update: (id, data) => api.put(`/diagnoses/${id}`, data),
    delete: (id) => api.delete(`/diagnoses/${id}`),
  },

  // Vaccinations
  vaccinations: {
    getAll: () => api.get('/vaccinations'),
    getById: (id) => api.get(`/vaccinations/${id}`),
    create: (data) => api.post('/vaccinations', data),
    update: (id, data) => api.put(`/vaccinations/${id}`, data),
    delete: (id) => api.delete(`/vaccinations/${id}`),
  },

  // Médicaments
  medicines: {
    getAll: () => api.get('/medicines'),
    getById: (id) => api.get(`/medicines/${id}`),
    create: (data) => api.post('/medicines', data),
    update: (id, data) => api.put(`/medicines/${id}`, data),
    delete: (id) => api.delete(`/medicines/${id}`),
  },

  // Personnel (users authentifiés)
  personnel: {
    getAll: () => api.get('/personnel'),
  },

  // Personnel (staff)
  staff: {
    getAll: () => api.get('/staff'),
    getById: (id) => api.get(`/staff/${id}`),
    create: (data) => api.post('/staff', data),
    update: (id, data) => api.put(`/staff/${id}`, data),
    delete: (id) => api.delete(`/staff/${id}`),
  },

  // Inventaire
  inventory: {
    getAll: () => api.get('/inventory'),
    getById: (id) => api.get(`/inventory/${id}`),
    create: (data) => api.post('/inventory', data),
    update: (id, data) => api.put(`/inventory/${id}`, data),
    delete: (id) => api.delete(`/inventory/${id}`),
    getLowStock: () => api.get('/inventory/low-stock'),
    getOutOfStock: () => api.get('/inventory/out-of-stock'),
  },

  // Authentification
  auth: {
    login: (credentials) => api.post('/auth/login', credentials),
    logout: () => api.post('/auth/logout'),
    refresh: () => api.post('/auth/refresh'),
    getUser: () => api.get('/auth/user'),
    validateToken: () => api.post('/auth/validate-token'),
  },

  // Abonnements (Subscriptions) - Super Admin
  subscriptions: {
    // Plans
    getPlans: () => api.get('/admin/subscriptions/plans'),
    getPlan: (id) => api.get(`/admin/subscriptions/plans/${id}`),
    createPlan: (data) => api.post('/admin/subscriptions/plans', data),
    updatePlan: (id, data) => api.put(`/admin/subscriptions/plans/${id}`, data),
    toggleModule: (planId, moduleId) => api.put(`/admin/subscriptions/plans/${planId}/modules/${moduleId}/toggle`),
    
    // Subscriptions
    getAll: (params) => api.get('/admin/subscriptions', { params }),
    getById: (id) => api.get(`/admin/subscriptions/${id}`),
    assign: (data) => api.post('/admin/subscriptions/assign', data),
    changePlan: (id, data) => api.put(`/admin/subscriptions/${id}/change-plan`, data),
    cancel: (id) => api.post(`/admin/subscriptions/${id}/cancel`),
    renew: (id) => api.post(`/admin/subscriptions/${id}/renew`),
    
    // Stats
    getStats: () => api.get('/admin/subscriptions/stats'),
    
    // Module definitions
    getModuleDefinitions: () => api.get('/admin/subscriptions/modules/definitions'),
    
    // By establishment
    getByEtablissement: (etablissementId) => api.get(`/admin/subscriptions/by-etablissement/${etablissementId}`),

    // Mon abonnement (personnel, limité à son propre établissement)
    getMine: () => api.get('/subscription/current'),
    getAvailablePlans: () => api.get('/subscription/plans'),
  },

  // Demandes d'upgrade d'abonnement
  upgradeRequests: {
    create: (data) => api.post('/subscription/upgrade-request', data),
    getMine: () => api.get('/subscription/upgrade-requests/my'),
    getAll: (params) => api.get('/admin/subscription-upgrade-requests', { params }),
    respond: (id, data) => api.post(`/admin/subscription-upgrade-requests/${id}/respond`, data),
  },
};

export default api;
