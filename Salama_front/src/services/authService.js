import axios from 'axios';
import { dispatchRedirectToLogin } from './authEvents';
import {
  normalizeRole,
  ROLE_ADMIN,
  ROLE_MEDECIN,
  ROLE_INFIRMIER,
  ROLE_SAGEFEMME,
  ROLE_PHARMACIEN,
} from '../constants/roles.js';

// Configuration de base pour Axios
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

// Créer une instance Axios avec configuration par défaut
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // Accepter les codes 403 comme des réponses normales pour éviter les logs d'erreur
  validateStatus: function (status) {
    return status < 500; // Accepter les codes 2xx, 3xx, 4xx comme succès
  },
});

// Intercepteur de requête pour marquer les requêtes verify-token
apiClient.interceptors.request.use(
  (config) => {
    if (config.url?.includes('/verify-token')) {
      config.silent = true;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour transformer les erreurs 403 et 401 sur verify-token en réponses normales avant le logging
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Pour toutes les erreurs 403 ou 401 sur verify-token, les transformer en réponses normales
    if (error.config?.silent && (error.response?.status === 403 || error.response?.status === 401)) {
      // Déclencher l'événement FORCED_LOGOUT si nécessaire
      if (error.response?.data?.code === 'FORCED_LOGOUT') {
        const forcedLogoutEvent = new CustomEvent('forcedLogout', {
          detail: {
            reason: error.response.data.message || 'Votre établissement a été modifié par un administrateur'
          }
        });
        window.dispatchEvent(forcedLogoutEvent);
      }
      // Retourner comme une réponse normale pour éviter le log dans la console
      return Promise.resolve(error.response);
    }
    return Promise.reject(error);
  }
);


// Service d'authentification
class AuthService {
  constructor() {
    this.token = localStorage.getItem('jwt_token');
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    this.setupInterceptors();
  }

  // Configuration des intercepteurs pour les requêtes et réponses
  setupInterceptors() {
    // Intercepteur de requête : ajouter le token personnel ou JWT + établissement
    apiClient.interceptors.request.use(
      (config) => {
        // Pour les routes d'authentification publique / login, ne jamais envoyer d'anciens headers de session
        if (config.url?.includes('/personnel/login') || config.url?.includes('/admin/login')) {
          delete config.headers['Authorization'];
          delete config.headers['X-Etablissement-Id'];
          delete config.headers['X-Etablissement-Token'];
          return config;
        }
        // Détecter les routes SuperAdmin
        const isSuperAdminRoute =
          config.url?.startsWith('/admin/etablissements') ||
          config.url?.startsWith('/admin/subscriptions') ||
          config.url?.startsWith('/admin/stats') ||
          config.url?.startsWith('/admin/upgrade-requests') ||
          config.url?.startsWith('/admin/plans') ||
          config.url?.startsWith('/admin/settings') ||
          (typeof window !== 'undefined' && 
           window.location.pathname.startsWith('/tritor52') && 
           !config.url?.startsWith('/etablissement/') && 
           !config.url?.startsWith('/subscription/') && 
           !config.url?.startsWith('/personnel/'));

        const isEtablissementRoute = config.url?.includes('/etablissement/');
        const isSubscriptionRoute = config.url?.includes('/subscription/');
        
        let token;
        if (isSuperAdminRoute) {
          // Exclusif au token SuperAdmin
          token = localStorage.getItem('jwt_token');
        } else if (isEtablissementRoute || isSubscriptionRoute) {
          // Pour les routes établissement et abonnement, priorité au token établissement, repli sur token personnel
          token = localStorage.getItem('etablissement_token') || localStorage.getItem('personnel_token');
        } else {
          // Pour les autres routes, priorité au personnel_token
          token = localStorage.getItem('personnel_token') || localStorage.getItem('etablissement_token');
        }

        // Pour verify-token d'établissement, s'assurer que le header X-Etablissement-Token est prioritaire et ne pas envoyer de token SuperAdmin en Bearer
        if (config.url?.includes('/etablissement/verify-token')) {
          const etabToken = localStorage.getItem('etablissement_token');
          if (etabToken) {
            config.headers['X-Etablissement-Token'] = etabToken;
          }
          if (config.headers['X-Etablissement-Token']) {
            token = null;
            delete config.headers['Authorization'];
          }
        }
        
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        
        // Ne pas envoyer X-Etablissement-Id sur les routes SuperAdmin
        let etabId = null;
        if (!isSuperAdminRoute) {
          // Cas 1: Établissement connecté
          const etabData = localStorage.getItem('etablissement_data');
          if (etabData) {
            try {
              const etab = JSON.parse(etabData);
              if (etab?.id) {
                etabId = etab.id;
              }
            } catch (e) {}
          }
          
          // Cas 2: Personnel connecté (utiliser etablissement_id du personnel)
          if (!etabId) {
            const personnelData = localStorage.getItem('personnel_data');
            if (personnelData) {
              try {
                const personnel = JSON.parse(personnelData);
                if (personnel?.etablissement_id) {
                  etabId = personnel.etablissement_id;
                }
              } catch (e) {}
            }
          }
          
          if (etabId) {
            config.headers['X-Etablissement-Id'] = etabId;
          }
        }
        
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Intercepteur de réponse : gérer les erreurs d'authentification
    apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        // Pour toutes les erreurs 403 ou 401 sur verify-token, les transformer en réponses normales
        if (error.config?.silent && (error.response?.status === 403 || error.response?.status === 401)) {
          // Déclencher un événement personnalisé si c'est FORCED_LOGOUT
          if (error.response?.data?.code === 'FORCED_LOGOUT') {
            const forcedLogoutEvent = new CustomEvent('forcedLogout', {
              detail: {
                reason: error.response.data.message || 'Votre établissement a été modifié par un administrateur'
              }
            });
            window.dispatchEvent(forcedLogoutEvent);
          }
          // Retourner comme une réponse normale pour éviter le log dans la console
          return Promise.resolve(error.response);
        }

        // Pour les autres erreurs FORCED_LOGOUT, les transformer en réponses normales
        if (error.response?.status === 403 && error.response?.data?.code === 'FORCED_LOGOUT') {
          // Déclencher un événement personnalisé pour afficher la modale de déconnexion forcée
          const forcedLogoutEvent = new CustomEvent('forcedLogout', {
            detail: {
              reason: error.response.data.message || 'Votre établissement a été modifié par un administrateur'
            }
          });
          window.dispatchEvent(forcedLogoutEvent);
          // Retourner comme une réponse normale pour éviter le log dans la console
          return Promise.resolve(error.response);
        }

        // Ne pas déconnecter automatiquement pour les routes d'établissement
        const isEtablissementRoute = error.config?.url?.includes('/etablissement/');
        if (error.response?.status === 401 && !error.config.url.includes('/auth/login') && !isEtablissementRoute) {
          const isSuperAdmin =
            error.config?.url?.startsWith('/admin/') ||
            (typeof window !== 'undefined' && window.location.pathname.startsWith('/tritor52'));

          if (isSuperAdmin) {
            this.clearAuth();
          } else {
            localStorage.removeItem('personnel_token');
            localStorage.removeItem('personnel_data');
          }
          dispatchRedirectToLogin();
        }

        // Gérer les erreurs de limites dépassées
        if (error.response?.status === 403 && error.response?.data?.code === 'LIMIT_EXCEEDED') {
          // Déclencher un événement personnalisé pour afficher la modale
          const limitAlertEvent = new CustomEvent('limitExceeded', {
            detail: error.response.data
          });
          window.dispatchEvent(limitAlertEvent);
        }

        // Quand un module n'est pas inclus dans l'abonnement, notifier la sidebar
        if (error.response?.status === 403 && error.response?.data?.code === 'MODULE_NOT_INCLUDED' && error.response?.data?.module_key) {
          window.dispatchEvent(new CustomEvent('module:blocked', {
            detail: { moduleKey: error.response.data.module_key }
          }));
        }

        return Promise.reject(error);
      }
    );
  }

  // Connexion
  async login(credentials) {
    try {
      const response = await apiClient.post('/auth/login', credentials);
      
      if (response.data.success) {
        const { token, user } = response.data.data;
        
        // Stocker le token et l'utilisateur
        this.setToken(token);
        this.setUser(user);
        
        
        return {
          success: true,
          user,
          token: token
        };
      }
      
      return {
        success: false,
        message: response.data.message || 'Erreur de connexion'
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur de connexion'
      };
    }
  }

  // Déconnexion
  async logout() {
    try {
      const token = this.getToken();
      if (token) {
        await apiClient.post('/auth/logout', {}, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    } catch (error) {
      // Silencieux : le token peut déjà être invalide
    } finally {
      this.clearAuth();
    }
  }

  // Rafraîchir le token
  async refreshToken() {
    try {
      const response = await apiClient.post('/auth/refresh');
      
      if (response.data.success) {
        const { token } = response.data.data;
        this.setToken(token);
        return token;
      }
      
      throw new Error('Impossible de rafraîchir le token');
    } catch (error) {
      this.clearAuth();
      throw error;
    }
  }

  // Obtenir l'utilisateur actuel
  async getCurrentUser() {
    try {
      const response = await apiClient.get('/auth/user');
      
      if (response.data.success) {
        const user = response.data.data;
        this.setUser(user);
        return user;
      }
      
      throw new Error('Utilisateur non trouvé');
    } catch (error) {
      this.clearAuth();
      throw error;
    }
  }

  // Changer le mot de passe
  async changePassword(passwordData) {
    try {
      const response = await apiClient.post('/auth/change-password', passwordData);
      
      return {
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors du changement de mot de passe'
      };
    }
  }

  // Valider le token
  async validateToken() {
    try {
      const response = await apiClient.post('/auth/validate-token');
      return response.data.success;
    } catch (error) {
      return false;
    }
  }

  // Vérifier si l'utilisateur est authentifié
  isAuthenticated() {
    return !!this.token && !!this.user;
  }

  // Obtenir le token
  getToken() {
    return this.token || localStorage.getItem('jwt_token');
  }

  // Définir le token
  setToken(token) {
    this.token = token;
    localStorage.setItem('jwt_token', token);
  }

  // Obtenir l'utilisateur
  getUser() {
    if (this.user) {
      return this.user;
    }
    
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Définir l'utilisateur
  setUser(user) {
    this.user = user;
    localStorage.setItem('user', JSON.stringify(user));
  }

  // Nettoyer les données d'authentification
  clearAuth() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user');
    localStorage.removeItem('super_admin_token');
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('super_admin_token');
    }
  }

  // Vérifier si l'utilisateur a un rôle spécifique
  hasRole(role) {
    const user = this.getUser();
    if (!user) return false;
    return normalizeRole(user.role) === normalizeRole(role);
  }

  // Vérifier si l'utilisateur est gérant/administrateur
  isAdmin() {
    return this.hasRole(ROLE_ADMIN);
  }

  // Vérifier si l'utilisateur est médecin
  isMedecin() {
    return this.hasRole(ROLE_MEDECIN);
  }

  // Vérifier si l'utilisateur est infirmier
  isInfirmier() {
    return this.hasRole(ROLE_INFIRMIER);
  }

  // Vérifier si l'utilisateur est sage-femme
  isSageFemme() {
    return this.hasRole(ROLE_SAGEFEMME);
  }

  // Vérifier si l'utilisateur est pharmacien
  isPharmacien() {
    return this.hasRole(ROLE_PHARMACIEN);
  }

  // Vérifier si l'utilisateur a une permission spécifique
  hasPermission(permission) {
    const user = this.getUser();
    
    if (!user) return false;
    
    // Le gérant/admin dispose de toutes les permissions
    if (normalizeRole(user.role) === ROLE_ADMIN) return true;
    
    // Vérifier les permissions de l'utilisateur
    const permissions = user.permissions || [];
    return permissions.includes('*') || 
           permissions.includes(permission) ||
           permissions.some(p => p.startsWith(permission.split('.')[0] + '.*'));
  }

  // Obtenir les permissions de l'utilisateur
  getPermissions() {
    const user = this.getUser();
    return user?.permissions || [];
  }

  // Obtenir le nom complet de l'utilisateur
  getUserFullName() {
    const user = this.getUser();
    return user?.nom_complet || '';
  }

  // Obtenir le rôle libellé de l'utilisateur
  getUserRoleLabel() {
    const user = this.getUser();
    return user?.role_libelle || '';
  }
}

// Créer une instance singleton du service d'authentification
const authService = new AuthService();

export default authService;
export { apiClient };
