import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const MOIS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

function formatFrenchDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return `${String(d.getDate()).padStart(2, '0')} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
}

function escapeHtml(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function safeFileName(name) {
  return String(name || 'ordonnance').replace(/[^\w.-]+/g, '_');
}

/**
 * Normalise les données d'ordonnance pour les exports
 */
export function buildOrdonnanceModel(ordonnance, settings = {}) {
  const patient = ordonnance?.patient || {};
  const doctor = ordonnance?.doctor || {};
  const personnel = ordonnance?.personnel || {};

  const patientNom = patient.nom_complet ||
    (patient.nom && patient.prenom ? `${patient.prenom} ${patient.nom}` : (patient.nom || ordonnance?.patient_nom || 'Patient'));

  const doctorNom = doctor.nom_complet ||
    doctor.name ||
    (doctor.nom ? `Dr. ${doctor.nom} ${doctor.prenom || ''}`.trim() : (personnel.nom ? `${personnel.nom} ${personnel.prenom || ''}`.trim() : 'Médecin traitant'));

  const rawMedicines = Array.isArray(ordonnance?.medicines) ? ordonnance.medicines : [];
  const medicines = rawMedicines.map((m, idx) => ({
    numero: idx + 1,
    nom: m.nom || m.name || m.designation || 'Médicament',
    forme: m.forme || m.form || '',
    dosage: m.dosage || '',
    posologie: m.posologie || m.dosage_instruction || m.frequence || '-',
    duree: m.duree || m.duration || '-',
    quantite: m.quantite || m.quantity || '',
    instructions: m.instructions || m.remarques || '',
  }));

  const centre = {
    nom: settings?.nom_centre || settings?.nom || 'CENTRE MEDICAL SALAMA',
    adresse: settings?.adresse || 'Madagascar',
    telephone: settings?.telephone || settings?.contact || '',
    email: settings?.email || '',
    logo: settings?.logo || '',
  };

  return {
    id: ordonnance?.id || '',
    date: formatFrenchDate(ordonnance?.prescription_date || ordonnance?.date || new Date()),
    validUntil: ordonnance?.valid_until ? formatFrenchDate(ordonnance.valid_until) : null,
    patient: {
      nom: patientNom,
      age: patient.age || (patient.date_of_birth ? `${Math.floor((new Date() - new Date(patient.date_of_birth)) / (365.25 * 24 * 3600 * 1000))} ans` : ''),
      sexe: patient.sexe || patient.gender || '',
      telephone: patient.telephone || patient.phone || '',
      adresse: patient.adresse || patient.address || '',
      numeroDossier: patient.numero_dossier || patient.id ? `P-${String(patient.id).padStart(5, '0')}` : '',
    },
    doctor: {
      nom: doctorNom,
      specialty: doctor.specialty || doctor.specialite || 'Médecin Généraliste',
      license: doctor.license_number || '',
    },
    medicines,
    instructions: ordonnance?.instructions || '',
    centre,
  };
}

/**
 * Exporte l'ordonnance en PDF
 */
export function exportOrdonnanceToPDF(ordonnance, settings = {}) {
  const m = buildOrdonnanceModel(ordonnance, settings);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const TEAL = [13, 148, 136];
  const DARK = [30, 41, 59];
  const GRAY = [100, 116, 139];

  // En-tête Centre
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...TEAL);
  doc.text(m.centre.nom.toUpperCase(), 14, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...GRAY);
  let headerY = 25;
  if (m.centre.adresse) {
    doc.text(m.centre.adresse, 14, headerY);
    headerY += 4.5;
  }
  if (m.centre.telephone || m.centre.email) {
    const contactLine = [m.centre.telephone ? `Tél: ${m.centre.telephone}` : '', m.centre.email ? `Email: ${m.centre.email}` : ''].filter(Boolean).join(' | ');
    doc.text(contactLine, 14, headerY);
    headerY += 5;
  }

  // Ligne de séparation
  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.8);
  doc.line(14, headerY, 196, headerY);

  // Titre Ordonnance
  const titleY = headerY + 12;
  doc.setFillColor(240, 253, 250);
  doc.roundedRect(65, titleY - 6, 80, 10, 2, 2, 'F');
  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.3);
  doc.roundedRect(65, titleY - 6, 80, 10, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...TEAL);
  doc.text('ORDONNANCE MÉDICALE', 105, titleY, { align: 'center' });

  // Cadre Médecin & Patient
  const boxY = titleY + 10;
  doc.setFillColor(248, 250, 252);
  doc.rect(14, boxY, 182, 26, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.2);
  doc.rect(14, boxY, 182, 26, 'S');

  // Colonne Prescripteur
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...DARK);
  doc.text(`Prescripteur : ${m.doctor.nom}`, 18, boxY + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...GRAY);
  doc.text(`Spécialité : ${m.doctor.specialty}`, 18, boxY + 13);
  doc.text(`Date : ${m.date}`, 18, boxY + 19);

  // Colonne Patient
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...DARK);
  doc.text(`Patient : ${m.patient.nom}`, 110, boxY + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...GRAY);
  const patientDetails = [
    m.patient.age ? `Âge: ${m.patient.age}` : '',
    m.patient.sexe ? `Sexe: ${m.patient.sexe}` : '',
    m.patient.numeroDossier ? `Dossier: ${m.patient.numeroDossier}` : '',
  ].filter(Boolean).join(' | ');
  doc.text(patientDetails || 'Patient suivi', 110, boxY + 13);
  if (m.patient.telephone) {
    doc.text(`Tél : ${m.patient.telephone}`, 110, boxY + 19);
  }

  // Tableau des médicaments
  const tableData = m.medicines.map((med) => [
    `${med.numero}. ${med.nom}${med.dosage ? ' (' + med.dosage + ')' : ''}${med.forme ? ' - ' + med.forme : ''}${med.instructions ? '\n   Note: ' + med.instructions : ''}`,
    med.posologie,
    med.duree,
    med.quantite || '-',
  ]);

  autoTable(doc, {
    head: [['Médicament / Forme', 'Posologie', 'Durée', 'Quantité']],
    body: tableData,
    startY: boxY + 30,
    theme: 'grid',
    headStyles: {
      fillColor: TEAL,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8.5,
      textColor: DARK,
      cellPadding: 3.5,
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { cellWidth: 85 },
      1: { cellWidth: 50 },
      2: { cellWidth: 27 },
      3: { cellWidth: 20, halign: 'center' },
    },
    margin: { left: 14, right: 14 },
  });

  let currentY = doc.lastAutoTable.finalY + 8;

  // Instructions particulières
  if (m.instructions && m.instructions.trim()) {
    if (currentY > 240) {
      doc.addPage();
      currentY = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...DARK);
    doc.text('Recommandations / Précautions particulières :', 14, currentY);
    currentY += 4.5;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const splitInstructions = doc.splitTextToSize(m.instructions, 182);
    doc.text(splitInstructions, 14, currentY);
    currentY += splitInstructions.length * 4.5 + 4;
  }

  // Signature
  if (currentY > 245) {
    doc.addPage();
    currentY = 25;
  }
  const signY = Math.max(currentY + 6, 235);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...DARK);
  doc.text('Signature & Cachet du Médecin :', 125, signY);

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.rect(125, signY + 3, 65, 24, 'S');

  // Pied de page
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `${m.centre.nom} - Document médical confidentiel - Généré le ${new Date().toLocaleDateString('fr-FR')}`,
    105,
    285,
    { align: 'center' }
  );

  const filename = `Ordonnance_${safeFileName(m.patient.nom)}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
}

/**
 * Exporte l'ordonnance au format Word (.doc)
 */
export function exportOrdonnanceToWord(ordonnance, settings = {}) {
  const m = buildOrdonnanceModel(ordonnance, settings);

  const lignesHtml = m.medicines.length
    ? m.medicines
        .map(
          (med) => `
        <tr>
          <td style="border: 0.5pt solid #cbd5e1; padding: 6pt 8pt; font-size: 10pt; color: #1e293b;">
            <strong>${med.numero}. ${escapeHtml(med.nom)}</strong>
            ${med.dosage ? ` (${escapeHtml(med.dosage)})` : ''}
            ${med.forme ? ` - <em>${escapeHtml(med.forme)}</em>` : ''}
            ${med.instructions ? `<div style="font-size: 8.5pt; color: #64748b; margin-top: 2pt;">Note: ${escapeHtml(med.instructions)}</div>` : ''}
          </td>
          <td style="border: 0.5pt solid #cbd5e1; padding: 6pt 8pt; font-size: 10pt; color: #1e293b;">${escapeHtml(med.posologie)}</td>
          <td style="border: 0.5pt solid #cbd5e1; padding: 6pt 8pt; font-size: 10pt; color: #1e293b; text-align: center;">${escapeHtml(med.duree)}</td>
          <td style="border: 0.5pt solid #cbd5e1; padding: 6pt 8pt; font-size: 10pt; color: #1e293b; text-align: center;">${escapeHtml(med.quantite || '-')}</td>
        </tr>`
        )
        .join('')
    : `<tr><td colspan="4" style="border: 0.5pt solid #cbd5e1; padding: 10pt; text-align: center; color: #94a3b8;">Aucun médicament prescrit</td></tr>`;

  const documentHtml = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>Ordonnance Médicale</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page {
      size: A4 portrait;
      margin: 20mm 20mm 20mm 20mm;
      mso-header-margin: 10mm;
      mso-footer-margin: 10mm;
    }
    body {
      font-family: 'Calibri', 'Segoe UI', Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.4;
      color: #1e293b;
      margin: 0;
      padding: 0;
    }
  </style>
</head>
<body>
  <div style="max-width: 650pt; margin: 0 auto;">
    <!-- En-tête -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 12pt;">
      <tr>
        <td style="vertical-align: top;">
          <h1 style="color: #0d9488; font-size: 16pt; margin: 0 0 4pt 0; text-transform: uppercase;">${escapeHtml(m.centre.nom)}</h1>
          ${m.centre.adresse ? `<p style="margin: 0; font-size: 9pt; color: #64748b;">${escapeHtml(m.centre.adresse)}</p>` : ''}
          ${m.centre.telephone ? `<p style="margin: 0; font-size: 9pt; color: #64748b;">Tél: ${escapeHtml(m.centre.telephone)} ${m.centre.email ? ' | ' + escapeHtml(m.centre.email) : ''}</p>` : ''}
        </td>
        <td style="vertical-align: top; text-align: right;">
          <p style="margin: 0; font-size: 10pt; font-weight: bold; color: #334155;">Date : ${escapeHtml(m.date)}</p>
          ${m.validUntil ? `<p style="margin: 2pt 0 0 0; font-size: 9pt; color: #64748b;">Valable jusqu'au : ${escapeHtml(m.validUntil)}</p>` : ''}
        </td>
      </tr>
    </table>

    <div style="border-top: 2pt solid #0d9488; margin-bottom: 18pt;"></div>

    <!-- Titre -->
    <div style="text-align: center; margin-bottom: 20pt;">
      <span style="display: inline-block; background-color: #f0fdfa; border: 1pt solid #0d9488; color: #0d9488; padding: 6pt 24pt; font-size: 14pt; font-weight: bold; letter-spacing: 1px; border-radius: 4pt;">
        ORDONNANCE MÉDICALE
      </span>
    </div>

    <!-- Info Prescripteur et Patient -->
    <table style="width: 100%; border-collapse: collapse; background-color: #f8fafc; border: 1pt solid #e2e8f0; margin-bottom: 20pt;">
      <tr>
        <td style="padding: 10pt 14pt; width: 50%; vertical-align: top; border-right: 1pt solid #e2e8f0;">
          <p style="margin: 0 0 4pt 0; font-size: 8.5pt; text-transform: uppercase; color: #64748b; font-weight: bold;">Médecin prescripteur</p>
          <p style="margin: 0; font-size: 11pt; font-weight: bold; color: #0f172a;">${escapeHtml(m.doctor.nom)}</p>
          <p style="margin: 2pt 0 0 0; font-size: 9pt; color: #475569;">${escapeHtml(m.doctor.specialty)}</p>
        </td>
        <td style="padding: 10pt 14pt; width: 50%; vertical-align: top;">
          <p style="margin: 0 0 4pt 0; font-size: 8.5pt; text-transform: uppercase; color: #64748b; font-weight: bold;">Patient</p>
          <p style="margin: 0; font-size: 11pt; font-weight: bold; color: #0f172a;">${escapeHtml(m.patient.nom)}</p>
          <p style="margin: 2pt 0 0 0; font-size: 9pt; color: #475569;">
            ${[m.patient.age, m.patient.sexe, m.patient.numeroDossier].filter(Boolean).map(escapeHtml).join(' | ')}
          </p>
          ${m.patient.telephone ? `<p style="margin: 2pt 0 0 0; font-size: 8.5pt; color: #64748b;">Tél: ${escapeHtml(m.patient.telephone)}</p>` : ''}
        </td>
      </tr>
    </table>

    <!-- Tableau Médicaments -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 18pt;">
      <thead>
        <tr style="background-color: #0d9488; color: #ffffff;">
          <th style="padding: 8pt; font-size: 9.5pt; text-align: left; border: 0.5pt solid #0d9488;">Médicament & Forme</th>
          <th style="padding: 8pt; font-size: 9.5pt; text-align: left; border: 0.5pt solid #0d9488;">Posologie</th>
          <th style="padding: 8pt; font-size: 9.5pt; text-align: center; width: 65pt; border: 0.5pt solid #0d9488;">Durée</th>
          <th style="padding: 8pt; font-size: 9.5pt; text-align: center; width: 55pt; border: 0.5pt solid #0d9488;">Quantité</th>
        </tr>
      </thead>
      <tbody>
        ${lignesHtml}
      </tbody>
    </table>

    ${m.instructions && m.instructions.trim() ? `
    <div style="background-color: #f1f5f9; border-left: 3pt solid #0d9488; padding: 10pt 14pt; margin-bottom: 24pt;">
      <p style="margin: 0 0 4pt 0; font-size: 9pt; font-weight: bold; color: #0f172a;">Recommandations particulières :</p>
      <p style="margin: 0; font-size: 9.5pt; color: #334155; font-style: italic;">${escapeHtml(m.instructions)}</p>
    </div>` : ''}

    <!-- Bloc Signature -->
    <table style="width: 100%; border-collapse: collapse; margin-top: 30pt;">
      <tr>
        <td style="width: 55%;"></td>
        <td style="width: 45%; text-align: center;">
          <p style="margin: 0 0 4pt 0; font-size: 10pt; font-weight: bold; color: #0f172a;">Cachet & Signature du Médecin</p>
          <div style="height: 60pt; border: 0.5pt dashed #cbd5e1; margin-top: 6pt; background-color: #fcfcfc;"></div>
        </td>
      </tr>
    </table>

    <!-- Footer -->
    <div style="border-top: 0.5pt solid #e2e8f0; margin-top: 30pt; padding-top: 6pt; text-align: center; font-size: 8pt; color: #94a3b8;">
      ${escapeHtml(m.centre.nom)} - Document médical généré le ${new Date().toLocaleDateString('fr-FR')}
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob(['\ufeff' + documentHtml], {
    type: 'application/msword;charset=utf-8',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Ordonnance_${safeFileName(m.patient.nom)}_${new Date().toISOString().slice(0, 10)}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
