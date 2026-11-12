import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const exportToExcel = (data, fileName) => {
  if (!data || data.length === 0) return;
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

  try {
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  } catch (err) {
    // Fallback: array buffer + Blob download
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export const exportToPDF = (data, fileName, title) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(18);
  doc.text(title, 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(100);
  
  // Add date
  const date = new Date().toLocaleDateString('fr-FR');
  doc.text(`Généré le: ${date}`, 14, 30);
  
  // Prepare data for table
  if (data && data.length > 0) {
    const headers = Object.keys(data[0]);
    const rows = data.map(item => headers.map(header => String(item[header] ?? '')));
    
    const tableFn = typeof autoTable === 'function'
      ? autoTable
      : (typeof autoTable?.default === 'function'
        ? autoTable.default
        : (typeof doc.autoTable === 'function' ? doc.autoTable.bind(doc) : null));

    if (tableFn) {
      tableFn(doc, {
        head: [headers],
        body: rows,
        startY: 35,
        theme: 'striped',
        headStyles: { fillColor: [13, 148, 136] } // #0d9488 in RGB
      });
    }
  } else {
    doc.text("Aucune donnée à afficher", 14, 40);
  }
  
  doc.save(`${fileName}.pdf`);
};
