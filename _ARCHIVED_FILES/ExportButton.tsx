import React from 'react';
import { Download, FileText, Table, FileStack } from 'lucide-react';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { exportToExcel, exportToPDF } from '../lib/exportUtils';
import { toast } from 'sonner';

interface ExportButtonProps {
  data: any[];
  fileName: string;
  title: string;
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  label?: string;
}

export function ExportButton({ 
  data, 
  fileName, 
  title, 
  variant = 'default', 
  size = 'default',
  className = '',
  label = 'Exporter'
}: ExportButtonProps) {
  
  const handleExport = (type: 'excel' | 'pdf' | 'both') => {
    if (!data || data.length === 0) {
      toast.error('Aucune donnée à exporter');
      return;
    }

    const toastId = toast.loading('Préparation de l\'exportation...');

    try {
      if (type === 'excel' || type === 'both') {
        exportToExcel(data, fileName);
      }
      
      if (type === 'pdf' || type === 'both') {
        exportToPDF(data, fileName, title);
      }

      toast.success('Exportation réussie', { id: toastId });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Erreur lors de l\'exportation', { id: toastId });
    }
  };

  return (
    <Popover>
      <PopoverTrigger render={
        <Button variant={variant} size={size} className={className}>
          <Download className="mr-2 h-4 w-4" /> {label}
        </Button>
      } />
      <PopoverContent className="w-48 p-2" align="end">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-gray-500 px-2 py-1">Format d'exportation</p>
          <Button 
            variant="ghost" 
            size="sm" 
            className="justify-start font-normal" 
            onClick={() => handleExport('excel')}
          >
            <Table className="mr-2 h-4 w-4 text-green-600" /> Excel (.xlsx)
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="justify-start font-normal" 
            onClick={() => handleExport('pdf')}
          >
            <FileText className="mr-2 h-4 w-4 text-red-600" /> PDF (.pdf)
          </Button>
          <div className="h-[1px] bg-gray-100 my-1"></div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="justify-start font-normal" 
            onClick={() => handleExport('both')}
          >
            <FileStack className="mr-2 h-4 w-4 text-blue-600" /> Les deux (ZIP)
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
