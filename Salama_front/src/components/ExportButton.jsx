import { useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { toast } from 'sonner';
import { exportToExcel, exportToPDF } from '../lib/exportUtils.js';

export function ExportButton({
  data,
  fileName,
  title = 'Export',
  variant = 'default',
  size = 'default',
  className = '',
  label = 'Exporter',
  showDropdown = true,
}) {
  const [open, setOpen] = useState(false);

  const handleExportJSON = () => {
    if (!data || data.length === 0) {
      toast.error('Aucune donnée à exporter');
      return;
    }
    const toastId = toast.loading('Préparation de l\'export...');
    try {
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
      toast.success('Export JSON réussi', { id: toastId });
    } catch (error) {
      toast.error('Erreur lors de l\'export', { id: toastId });
    }
    setOpen(false);
  };

  const handleExportExcel = () => {
    if (!data || data.length === 0) {
      toast.error('Aucune donnée à exporter');
      return;
    }
    const toastId = toast.loading('Préparation de l\'export Excel...');
    try {
      exportToExcel(data, fileName);
      toast.success('Export Excel réussi', { id: toastId });
    } catch (error) {
      toast.error('Erreur lors de l\'export Excel', { id: toastId });
    }
    setOpen(false);
  };

  const handleExportPDF = () => {
    if (!data || data.length === 0) {
      toast.error('Aucune donnée à exporter');
      return;
    }
    const toastId = toast.loading('Préparation de l\'export PDF...');
    try {
      exportToPDF(data, fileName, title);
      toast.success('Export PDF réussi', { id: toastId });
    } catch (error) {
      toast.error('Erreur lors de l\'export PDF', { id: toastId });
    }
    setOpen(false);
  };

  if (!showDropdown) {
    return (
      <Button variant={variant} size={size} className={className} onClick={handleExportExcel}>
        <Download className="mr-2 h-4 w-4" /> {label}
      </Button>
    );
  }

  return (
    <div className="relative inline-block">
      <Button variant={variant} size={size} className={className} onClick={() => setOpen(!open)}>
        <Download className="mr-2 h-4 w-4" /> {label}
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 z-20 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
            <button
              onClick={handleExportExcel}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <FileSpreadsheet className="h-4 w-4 text-green-600" />
              Excel (.xlsx)
            </button>
            <button
              onClick={handleExportPDF}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <FileText className="h-4 w-4 text-red-600" />
              PDF
            </button>
            <button
              onClick={handleExportJSON}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <Download className="h-4 w-4 text-gray-600" />
              JSON
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default ExportButton;
