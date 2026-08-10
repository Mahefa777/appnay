import { createContext, useContext, useState } from 'react';

const ForcedLogoutContext = createContext(null);

export function ForcedLogoutProvider({ children }) {
  const [forcedLogout, setForcedLogout] = useState(null);

  const triggerForcedLogout = (reason = 'Votre établissement a été modifié par un administrateur') => {
    setForcedLogout({ reason });
  };

  const closeForcedLogout = () => {
    setForcedLogout(null);
  };

  const handleLogout = () => {
    // Nettoyer les données d'établissement
    localStorage.removeItem('etablissement_token');
    localStorage.removeItem('etablissement_data');
    localStorage.removeItem('etablissement_id');
    localStorage.removeItem('forced_logout_in_progress');
    
    // Rediriger vers la page de login personnel
    window.location.href = '/login';
  };

  return (
    <ForcedLogoutContext.Provider value={{ triggerForcedLogout, closeForcedLogout, forcedLogout, handleLogout }}>
      {children}
    </ForcedLogoutContext.Provider>
  );
}

export const useForcedLogout = () => useContext(ForcedLogoutContext);
