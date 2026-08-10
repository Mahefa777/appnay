import { useEffect } from 'react';
import { useForcedLogout } from '../contexts/ForcedLogoutContext';
import ForcedLogoutModal from './ForcedLogoutModal';

const ForcedLogoutHandler = () => {
  const { triggerForcedLogout, closeForcedLogout, forcedLogout, handleLogout } = useForcedLogout();

  useEffect(() => {
    const handleForcedLogout = (event) => {
      const reason = event.detail?.reason || 'Votre établissement a été modifié par un administrateur';
      triggerForcedLogout(reason);
    };

    window.addEventListener('forcedLogout', handleForcedLogout);

    return () => {
      window.removeEventListener('forcedLogout', handleForcedLogout);
    };
  }, [triggerForcedLogout]);

  if (!forcedLogout) return null;

  return (
    <ForcedLogoutModal
      isOpen={!!forcedLogout}
      onClose={closeForcedLogout}
      reason={forcedLogout.reason}
      onLogout={handleLogout}
    />
  );
};

export default ForcedLogoutHandler;
