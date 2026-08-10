import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertModal } from './ui/Modal';

const LimitExceededModal = ({ 
  isOpen, 
  onClose, 
  limitType,
  limitName,
  currentUsage,
  limit,
  onUpgrade
}) => {
  const navigate = useNavigate();

  const handleViewSubscription = () => {
    navigate('/abonnement');
    onClose();
  };

  const getLimitIcon = () => {
    switch (limitType) {
      case 'patients':
        return (
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        );
      case 'staff':
        return (
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );
      case 'storage':
        return (
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
          </svg>
        );
      default:
        return (
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
    }
  };

  return (
    <AlertModal
      isOpen={isOpen}
      onClose={onClose}
      title="Limite atteinte"
      variant="warning"
      buttonText="Fermer"
    >
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 mb-4">
          {getLimitIcon()}
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-3">
          Limite de {limitName} atteinte
        </h3>
        <p className="text-gray-600 mb-4">
          Vous avez atteint la limite de votre abonnement actuel.
        </p>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Utilisation actuelle</span>
            <span className="text-sm font-semibold text-gray-900">
              {currentUsage} / {limit}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-yellow-500 h-2.5 rounded-full" 
              style={{ width: `${Math.min((currentUsage / limit) * 100, 100)}%` }}
            ></div>
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Pour continuer à utiliser cette fonctionnalité, veuillez mettre à niveau votre plan d'abonnement.
        </p>

        <button
          onClick={handleViewSubscription}
          className="w-full px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 mb-2"
        >
          Consulter Abonnement
        </button>

        {onUpgrade && (
          <button
            onClick={onUpgrade}
            className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Voir les plans d'abonnement
          </button>
        )}
      </div>
    </AlertModal>
  );
};

export default LimitExceededModal;
