import React from 'react';
import { Modal, ModalBody } from './ui/Modal';

const ForcedLogoutModal = ({ 
  isOpen, 
  onClose, 
  reason = 'Votre établissement a été modifié par un administrateur',
  countdown = 10,
  onLogout
}) => {
  const [timeLeft, setTimeLeft] = React.useState(countdown);

  React.useEffect(() => {
    if (!isOpen) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (onLogout) {
            onLogout();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, onLogout]);

  return (
    <Modal isOpen={isOpen} onClose={() => {}} size="sm">
      <ModalBody>
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 mb-4">
            <svg className="h-8 w-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">
            Déconnexion automatique
          </h3>
          <p className="text-gray-600 mb-4">
            {reason}
          </p>
          
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-center mb-2">
              <svg className="animate-spin h-5 w-5 text-orange-600 mr-2" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-lg font-semibold text-orange-800">
                Déconnexion dans {timeLeft} seconde{timeLeft > 1 ? 's' : ''}
              </span>
            </div>
            <p className="text-sm text-orange-700">
              Vous serez redirigé vers la page de connexion
            </p>
          </div>
        </div>
      </ModalBody>
    </Modal>
  );
};

export default ForcedLogoutModal;
