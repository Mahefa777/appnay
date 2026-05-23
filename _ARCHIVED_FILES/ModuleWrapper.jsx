import { useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';

// Ce composant wrapper capture les erreurs des modules et permet la navigation
export function ModuleWrapper({ children, moduleName }) {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState(null);

  const handleRetry = () => {
    setHasError(false);
    setError(null);
    window.location.reload(); // Simple solution pour réessayer
  };

  if (hasError) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Erreur dans le module {moduleName}
          </h2>
          <p className="text-gray-600 mb-4">
            {error || "Une erreur s'est produite lors du chargement de ce module."}
          </p>
          <div className="space-y-2">
            <Button onClick={handleRetry} className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" />
              Réessayer
            </Button>
            <p className="text-xs text-gray-500">
              Si le problème persiste, vérifiez que le backend est démarré.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onError={(error) => {
        console.error(`Erreur dans ${moduleName}:`, error);
        setHasError(true);
        setError(error.message);
      }}
    >
      {children}
    </div>
  );
}
