import axios from 'axios';
import { dispatchRedirectToLogin } from './authEvents';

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
});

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
        // Priorité au personnel_token (utilisé par le middleware 'personnel' du backend)
        let token = localStorage.getItem('personnel_token');
        if (!token) {
          token = this.getToken();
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
          } catch (e) {}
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
        if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
          this.clearAuth();
          localStorage.removeItem('personnel_token');
          localStorage.removeItem('personnel_data');
          dispatchRedirectToLogin();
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
        // Nettoyer le token personnel pour éviter les interférences
        localStorage.removeItem('personnel_token');
        localStorage.removeItem('personnel_data');
        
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
      if (this.token) {
        await apiClient.post('/auth/logout');
      }
    } catch (error) {
      // Silencieux : le token peut déjà être invalide
    } finally {
      this.clearAuth();
      localStorage.removeItem('personnel_token');
      localStorage.removeItem('personnel_data');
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
  }

  // Vérifier si l'utilisateur a un rôle spécifique
  hasRole(role) {
    const user = this.getUser();
    return user?.role === role || user?.role === 'admin';
  }

  // Vérifier si l'utilisateur est admin
  isAdmin() {
    return this.hasRole('admin');
  }

  // Vérifier si l'utilisateur est médecin
  isMedecin() {
    return this.hasRole('medecin');
  }

  // Vérifier si l'utilisateur est infirmier
  isInfirmier() {
    return this.hasRole('infirmier');
  }

  // Vérifier si l'utilisateur est secrétaire
  isSecretaire() {
    return this.hasRole('secretaire');
  }

  // Vérifier si l'utilisateur est laborantin
  isLaborantin() {
    return this.hasRole('laborantin');
  }

  // Vérifier si l'utilisateur a une permission spécifique
  hasPermission(permission) {
    const user = this.getUser();
    
    if (!user) return false;
    
    // Les admins ont toutes les permissions
    if (user.role === 'admin') return true;
    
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
