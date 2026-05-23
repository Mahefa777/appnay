import React from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { toast } from 'sonner';

export function ExportButton({ 
  data, 
  fileName, 
  title, 
  variant = 'default', 
  size = 'default',
  className = '',
  label = 'Exporter'
}) {
  
  const handleExport = (type) => {
    if (!data || data.length === 0) {
      toast.error('Aucune donnée à exporter');
      return;
    }

    const toastId = toast.loading('Préparation de l\'exportation...');

    try {
      // Export simplifié - juste pour le moment
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${fileName}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('Exportation réussie', { id: toastId });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Erreur lors de l\'exportation', { id: toastId });
    }
  };

  return (
    <Button 
      variant={variant} 
      size={size} 
      className={className}
      onClick={() => handleExport('json')}
    >
      <Download className="mr-2 h-4 w-4" /> {label}
    </Button>
  );
}

export default ExportButton;
