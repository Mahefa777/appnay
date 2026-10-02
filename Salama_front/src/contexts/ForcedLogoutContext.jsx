import { createContext, useContext, useState } from 'react';
import { clearEtablissementToken, clearForcedLogoutFlag } from '../services/etablissementSession.js';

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
    // Le serveur a revoque le credential etablissement : on le retire, lui et la
    // session personnel qui en depend. On garde en revanche la liaison de
    // l'appareil avec son etablissement (etablissement_data) : l'utilisateur ne
    // doit pas avoir a rechoisir son etablissement apres une modification
    // apportee par un administrateur.
    clearEtablissementToken();
    localStorage.removeItem('personnel_token');
    localStorage.removeItem('personnel_data');
    clearForcedLogoutFlag();

    // Rediriger vers la page de connexion personnel
    window.location.href = '/login';
  };

  return (
    <ForcedLogoutContext.Provider value={{ triggerForcedLogout, closeForcedLogout, forcedLogout, handleLogout }}>
      {children}
    </ForcedLogoutContext.Provider>
  );
}

export const useForcedLogout = () => useContext(ForcedLogoutContext);
