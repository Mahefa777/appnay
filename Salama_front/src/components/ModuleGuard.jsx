import { useState } from 'react';
import { useAbonnement } from '../contexts/AbonnementContext.jsx';
import SupportContactModal from './SupportContactModal.jsx';
import { Headphones } from 'lucide-react';

/**
 * Bloque l'accès à un module si l'abonnement ne le permet pas
 * Usage : <ModuleGuard module="analyses"><AnalysesPage /></ModuleGuard>
 */
export default function ModuleGuard({ module, children }) {
  const { isModuleAutorise, plan } = useAbonnement();
  const [showSupportModal, setShowSupportModal] = useState(false);

  if (isModuleAutorise(module)) return children;

  return (
    <>
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Module non inclus</h2>
          <p className="text-gray-500 mb-1">
            Ce module n'est pas disponible dans votre plan <strong>{plan}</strong>.
          </p>
          <p className="text-gray-500 mb-6">
            Contactez notre support pour upgrader votre abonnement.
          </p>
          <button
            type="button"
            onClick={() => setShowSupportModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium transition-colors shadow-xs"
          >
            <Headphones className="w-4 h-4" />
            <span>Contacter le support</span>
          </button>
        </div>
      </div>

      <SupportContactModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />
    </>
  );
}
