import React, { createContext, useContext, useReducer, useEffect } from 'react';
import authService from '../services/authService';

// État initial
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  error: null,
};

// Actions
const AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  LOAD_USER_START: 'LOAD_USER_START',
  LOAD_USER_SUCCESS: 'LOAD_USER_SUCCESS',
  LOAD_USER_FAILURE: 'LOAD_USER_FAILURE',
  CLEAR_ERROR: 'CLEAR_ERROR',
  UPDATE_USER: 'UPDATE_USER',
};

// Reducer pour l'état d'authentification
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOAD_USER_START:
      return {
        ...state,
        loading: true,
      };

    case AUTH_ACTIONS.LOAD_USER_SUCCESS:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        loading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOAD_USER_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    default:
      return state;
  }
};

// Créer le contexte
const AuthContext = createContext();

// Provider du contexte d'authentification
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Effet pour charger l'utilisateur au démarrage
  useEffect(() => {
    const loadUser = async () => {
      const token = authService.getToken();
      
      if (!token) {
        dispatch({ type: AUTH_ACTIONS.LOAD_USER_FAILURE, payload: null });
        return;
      }

      dispatch({ type: AUTH_ACTIONS.LOAD_USER_START });

      try {
        const user = await authService.getCurrentUser();
        dispatch({ type: AUTH_ACTIONS.LOAD_USER_SUCCESS, payload: user });
      } catch (error) {
        dispatch({ type: AUTH_ACTIONS.LOAD_USER_FAILURE, payload: null });
      }
    };

    loadUser();
  }, []);

  // Action de connexion
  const login = async (credentials) => {
    dispatch({ type: AUTH_ACTIONS.LOGIN_START });

    try {
      const result = await authService.login(credentials);
      
      if (result.success) {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_SUCCESS,
          payload: {
            user: result.user,
            token: result.token,
          },
        });
        return { success: true };
      } else {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_FAILURE,
          payload: result.message,
        });
        return { success: false, message: result.message };
      }
    } catch (error) {
      const message = error.message || 'Erreur de connexion';
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: message,
      });
      return { success: false, message };
    }
  };

  // Action de déconnexion
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    }
  };

  // Action de mise à jour de l'utilisateur
  const updateUser = (userData) => {
    dispatch({
      type: AUTH_ACTIONS.UPDATE_USER,
      payload: userData,
    });
    authService.setUser({ ...state.user, ...userData });
  };

  // Action de changement de mot de passe
  const changePassword = async (passwordData) => {
    try {
      const result = await authService.changePassword(passwordData);
      
      if (!result.success) {
        dispatch({
          type: AUTH_ACTIONS.LOGIN_FAILURE,
          payload: result.message,
        });
      }
      
      return result;
    } catch (error) {
      const message = error.message || 'Erreur lors du changement de mot de passe';
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: message,
      });
      return { success: false, message };
    }
  };

  // Action pour effacer les erreurs
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Vérifier les permissions
  const hasPermission = (permission) => {
    return authService.hasPermission(permission);
  };

  // Vérifier les rôles
  const hasRole = (role) => {
    return authService.hasRole(role);
  };

  const isAdmin = () => authService.isAdmin();
  const isMedecin = () => authService.isMedecin();
  const isInfirmier = () => authService.isInfirmier();
  const isSecretaire = () => authService.isSecretaire();
  const isLaborantin = () => authService.isLaborantin();

  // Valeur du contexte
  const value = {
    ...state,
    login,
    logout,
    updateUser,
    changePassword,
    clearError,
    hasPermission,
    hasRole,
    isAdmin,
    isMedecin,
    isInfirmier,
    isSecretaire,
    isLaborantin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook pour utiliser le contexte d'authentification
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  
  return context;
};

// Hook pour vérifier les permissions
export const usePermissions = () => {
  const { hasPermission, hasRole, isAdmin, isMedecin } = useAuth();
  
  return {
    hasPermission,
    hasRole,
    isAdmin,
    isMedecin,
    canAccessPatients: hasPermission('patients.view') || isAdmin(),
    canCreatePatients: hasPermission('patients.create') || isAdmin(),
    canUpdatePatients: hasPermission('patients.update') || isAdmin(),
    canDeletePatients: hasPermission('patients.delete') || isAdmin(),
    canAccessConsultations: hasPermission('consultations.view') || isAdmin(),
    canCreateConsultations: hasPermission('consultations.create') || isAdmin(),
    canUpdateConsultations: hasPermission('consultations.update') || isAdmin(),
    canDeleteConsultations: hasPermission('consultations.delete') || isAdmin(),
    canAccessAnalyses: hasPermission('analyses.view') || isAdmin(),
    canCreateAnalyses: hasPermission('analyses.create') || isAdmin(),
    canUpdateAnalyses: hasPermission('analyses.update') || isAdmin(),
    canDeleteAnalyses: hasPermission('analyses.delete') || isAdmin(),
    canAccessTraitements: hasPermission('traitements.view') || isAdmin(),
    canCreateTraitements: hasPermission('traitements.create') || isAdmin(),
    canUpdateTraitements: hasPermission('traitements.update') || isAdmin(),
    canDeleteTraitements: hasPermission('traitements.delete') || isAdmin(),
    canAccessMedicaments: hasPermission('medicaments.view') || isAdmin(),
    canCreateMedicaments: hasPermission('medicaments.create') || isAdmin(),
    canUpdateMedicaments: hasPermission('medicaments.update') || isAdmin(),
    canDeleteMedicaments: hasPermission('medicaments.delete') || isAdmin(),
    canAccessRDV: hasPermission('rdv.view') || isAdmin(),
    canCreateRDV: hasPermission('rdv.create') || isAdmin(),
    canUpdateRDV: hasPermission('rdv.update') || isAdmin(),
    canDeleteRDV: hasPermission('rdv.delete') || isAdmin(),
    canAccessEchoCPN: hasPermission('echo_cpn.view') || isAdmin(),
    canCreateEchoCPN: hasPermission('echo_cpn.create') || isAdmin(),
    canUpdateEchoCPN: hasPermission('echo_cpn.update') || isAdmin(),
    canDeleteEchoCPN: hasPermission('echo_cpn.delete') || isAdmin(),
    canAccessUsers: isAdmin(),
    canCreateUsers: isAdmin(),
    canUpdateUsers: isAdmin(),
    canDeleteUsers: isAdmin(),
  };
};

export default AuthContext;
