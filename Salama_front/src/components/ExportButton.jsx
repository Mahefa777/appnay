import { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Loader2 } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { toast } from 'sonner';
import { exportToExcel, exportToPDF } from '../lib/exportUtils.js';

export function ExportButton({
  data,
  getData,
  fileName,
  title = 'Export',
  variant = 'default',
  size = 'default',
  className = '',
  label = 'Exporter',
  showDropdown = true,
  direction = 'down', // 'down' | 'up'
  align = 'right',    // 'right' | 'left'
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const resolveData = async () => {
    if (typeof getData === 'function') {
      return await getData();
    }
    if (typeof data === 'function') {
      return await data();
    }
    return data || [];
  };

  const handleExportJSON = async () => {
    const toastId = toast.loading('Préparation de l\'export JSON...');
    setLoading(true);
    try {
      const rows = await resolveData();
      if (!rows || rows.length === 0) {
        toast.error('Aucune donnée à exporter', { id: toastId });
        setOpen(false);
        setLoading(false);
        return;
      }
      const jsonString = JSON.stringify(rows, null, 2);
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
      console.error('JSON export error:', error);
      toast.error('Erreur lors de l\'export JSON', { id: toastId });
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  const handleExportExcel = async () => {
    const toastId = toast.loading('Préparation de l\'export Excel...');
    setLoading(true);
    try {
      const rows = await resolveData();
      if (!rows || rows.length === 0) {
        toast.error('Aucune donnée à exporter', { id: toastId });
        setOpen(false);
        setLoading(false);
        return;
      }
      exportToExcel(rows, fileName);
      toast.success('Export Excel réussi', { id: toastId });
    } catch (error) {
      console.error('Excel export error:', error);
      toast.error('Erreur lors de l\'export Excel', { id: toastId });
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  const handleExportPDF = async () => {
    const toastId = toast.loading('Préparation de l\'export PDF...');
    setLoading(true);
    try {
      const rows = await resolveData();
      if (!rows || rows.length === 0) {
        toast.error('Aucune donnée à exporter', { id: toastId });
        setOpen(false);
        setLoading(false);
        return;
      }
      exportToPDF(rows, fileName, title);
      toast.success('Export PDF réussi', { id: toastId });
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Erreur lors de l\'export PDF', { id: toastId });
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  if (!showDropdown) {
    return (
      <Button variant={variant} size={size} className={className} onClick={handleExportExcel} disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
        {label}
      </Button>
    );
  }

  const verticalPosition = direction === 'up' ? 'bottom-full mb-1' : 'top-full mt-1';
  const horizontalPosition = align === 'left' ? 'left-0' : 'right-0';

  return (
    <div className="relative inline-block">
      <Button variant={variant} size={size} className={className} onClick={() => setOpen(!open)} disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
        {label}
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className={`absolute ${verticalPosition} ${horizontalPosition} z-50 w-44 bg-white rounded-lg shadow-xl border border-gray-200 py-1`}>
            <button
              onClick={handleExportExcel}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 text-green-600" />
              Excel (.xlsx)
            </button>
            <button
              onClick={handleExportPDF}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left transition-colors cursor-pointer"
            >
              <FileText className="h-4 w-4 text-red-600" />
              PDF
            </button>
            <button
              onClick={handleExportJSON}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 text-left transition-colors cursor-pointer"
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
