import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const exportToExcel = (data: any[], fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export const exportToPDF = (data: any[], fileName: string, title: string) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(18);
  doc.text(title, 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(100);
  
  // Add date
  const date = new Date().toLocaleDateString();
  doc.text(`Généré le: ${date}`, 14, 30);
  
  // Prepare data for table
  if (data.length > 0) {
    const headers = Object.keys(data[0]);
    const rows = data.map(item => headers.map(header => String(item[header] ?? '')));
    
    autoTable(doc, {
      head: [headers],
      body: rows,
      startY: 35,
      theme: 'striped',
      headStyles: { fillColor: [13, 148, 136] } // #0d9488 in RGB
    });
  } else {
    doc.text("Aucune donnée à afficher", 14, 40);
  }
  
  doc.save(`${fileName}.pdf`);
};
