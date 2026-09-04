import { useEffect } from 'react';
import { useLimitAlert } from '../contexts/LimitAlertContext';
import LimitExceededModal from './LimitExceededModal';
import { useNavigate } from 'react-router-dom';

const LimitAlertHandler = () => {
  const { showLimitAlert, closeLimitAlert, limitAlert } = useLimitAlert();
  const navigate = useNavigate();

  useEffect(() => {
    const handleLimitExceeded = (event) => {
      const data = event.detail;
      showLimitAlert(data);
    };

    window.addEventListener('limitExceeded', handleLimitExceeded);

    return () => {
      window.removeEventListener('limitExceeded', handleLimitExceeded);
    };
  }, [showLimitAlert]);

  const handleUpgrade = () => {
    closeLimitAlert();
    navigate('/mon-abonnement');
  };

  if (!limitAlert) return null;

  return (
    <LimitExceededModal
      isOpen={!!limitAlert}
      onClose={closeLimitAlert}
      limitType={limitAlert.limit_type}
      limitName={limitAlert.limit_name}
      currentUsage={limitAlert.current_usage}
      limit={limitAlert.limit}
      message={limitAlert.message}
      onUpgrade={handleUpgrade}
    />
  );
};

export default LimitAlertHandler;
