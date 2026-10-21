/**
 * Exportation d'une facture vers un document Word (.doc) ou PDF.
 *
 * Les factures créées par InvoiceService stockent leurs lignes dans la table
 * `invoice_items` (relation `invoiceItems`) ; les factures plus anciennes
 * utilisent encore la colonne JSON `items`. On accepte les deux formes.
 *
 * Le PDF est généré en vectoriel (jsPDF + autoTable) et non par capture d'écran :
 * le texte reste sélectionnable, le fichier est léger, et surtout il n'y a pas de
 * problème de CORS avec le logo distant (qui "colorerait" le canvas).
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const MOIS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const NAVY = [30, 58, 138];

function formatFrenchDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return `${String(d.getDate()).padStart(2, '0')} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Montant formaté à la française, 2 décimales.
 *
 * `toLocaleString('fr-FR')` sépare les milliers par une espace fine insécable
 * (U+202F). Cette caractère n'existe pas dans l'encodage WinAnsi des polices
 * standard de jsPDF : il est écrit en octet nul et s'affiche « / » dans le PDF
 * (20/000,00). On le remplace donc par l'espace insécable classique U+00A0,
 * qui est correctement encodée et se rend visuellement identique.
 */
function formatMontant(value) {
  const n = Number(value);
  return (Number.isFinite(n) ? n : 0)
    .toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    .replace(/ /g, ' ');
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

/**
 * Normalise la facture et ses lignes dans une structure unique, commune aux
 * deux exports.
 */
function buildModel(invoice, settings = {}) {
  const devise = settings?.devise || 'Ar';

  // L'API sérialise la relation en snake_case (`invoice_items`). On accepte
  // aussi `invoiceItems` et l'ancienne colonne JSON `items`.
  const rawLines = Array.isArray(invoice?.invoice_items) && invoice.invoice_items.length
    ? invoice.invoice_items
    : (Array.isArray(invoice?.invoiceItems) && invoice.invoiceItems.length
        ? invoice.invoiceItems
        : (Array.isArray(invoice?.items) ? invoice.items : []));

  const lignes = rawLines.map((l) => {
    const quantite = Number(l.quantity ?? l.qte ?? 1) || 0;
    const prixUnitaire = Number(l.unit_price ?? l.price ?? 0) || 0;
    const total = Number(l.total_amount ?? l.total ?? quantite * prixUnitaire) || 0;

    return {
      designation: l.label || l.description || l.name || '-',
      quantite,
      prixUnitaire,
      total,
    };
  });

  const sousTotal = Number(
    invoice?.subtotal ?? lignes.reduce((sum, l) => sum + l.total, 0)
  ) || 0;
  const remise = Number(invoice?.discount_amount ?? 0) || 0;
  const total = Number(invoice?.total_amount ?? (sousTotal - remise)) || 0;
  const paye = Number(invoice?.paid_amount ?? 0) || 0;
  const reste = Math.max(0, total - paye);

  const patient = invoice?.patient || {};

  return {
    devise,
    centre: {
      nom: settings?.nom_centre || 'CENTRE MEDICAL',
      adresse: settings?.adresse || '',
      telephone: settings?.telephone || '',
      email: settings?.email || '',
      medecinDirecteur: settings?.medecin_directeur || '',
    },
    facture: {
      numero: invoice?.invoice_number || invoice?.reference || '-',
      date: formatFrenchDate(invoice?.invoice_date || invoice?.date),
      echeance: formatFrenchDate(invoice?.due_date),
      statut: invoice?.status || '',
      notes: invoice?.notes || '',
    },
    patient: {
      nom: patient.nom_complet || (patient.nom && patient.prenom ? `${patient.prenom} ${patient.nom}` : (patient.nom || invoice?.patient_nom || 'N/A')),
      adresse: patient.adresse || patient.address || '',
      telephone: patient.telephone || patient.phone || '',
      dateNaissance: formatFrenchDate(patient.date_of_birth),
    },
    lignes,
    totaux: { sousTotal, remise, total, paye, reste },
    paiements: Array.isArray(invoice?.payments) ? invoice.payments : [],
  };
}

function safeFileName(numero) {
  return String(numero || 'facture').replace(/[^\w.-]+/g, '_');
}

export { buildModel, formatMontant, formatFrenchDate };


/* ------------------------------------------------------------------ */
/* Export Word (.doc)                                                  */
/* ------------------------------------------------------------------ */

export function exportInvoiceToWord(invoice, settings = {}) {
  if (!invoice) throw new Error('Facture introuvable');

  const m = buildModel(invoice, settings);
  const c = m.centre;

  const lignesHtml = m.lignes.length
    ? m.lignes
        .map(
          (l) => `
        <tr>
          <td style="border:0.5pt solid #999; padding: 5pt 6pt; font-size: 10.5pt;">${escapeHtml(l.designation)}</td>
          <td style="border:0.5pt solid #999; padding: 5pt 6pt; font-size: 10.5pt; text-align: center; width: 45pt;">${l.quantite}</td>
          <td style="border:0.5pt solid #999; padding: 5pt 6pt; font-size: 10.5pt; text-align: right; width: 85pt;">${escapeHtml(formatMontant(l.prixUnitaire))}</td>
          <td style="border:0.5pt solid #999; padding: 5pt 6pt; font-size: 10.5pt; text-align: right; width: 90pt;">${escapeHtml(formatMontant(l.total))}</td>
        </tr>`
        )
        .join('')
    : `<tr><td colspan="4" style="border:0.5pt solid #999; padding: 8pt; font-size: 10.5pt; text-align: center; color: #666;">Aucune ligne facturée</td></tr>`;

  const paiementsHtml = m.paiements.length
    ? `
      <h3 style="font-size: 11pt; margin: 14pt 0 4pt 0; color: #1e3a8a;">Reglements</h3>
      <table style="width: 100%; border-collapse: collapse;">
        ${m.paiements
          .map(
            (p) => `
        <tr>
          <td style="border:0.5pt solid #bbb; padding: 4pt 6pt; font-size: 10pt;">${escapeHtml(p.transaction_reference || p.payment_method || 'Paiement')}</td>
          <td style="border:0.5pt solid #bbb; padding: 4pt 6pt; font-size: 10pt;">${escapeHtml(formatFrenchDate(p.payment_date || p.created_at))}</td>
          <td style="border:0.5pt solid #bbb; padding: 4pt 6pt; font-size: 10pt; text-align: right;">${escapeHtml(formatMontant(p.amount))} ${escapeHtml(m.devise)}</td>
        </tr>`
          )
          .join('')}
      </table>`
    : '';

  const documentHtml = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>Facture ${escapeHtml(m.facture.numero)}</title>
  <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
  <style>
    @page { size: 21cm 29.7cm; margin: 1.4cm; }
    body { font-family: Calibri, Arial, sans-serif; color: #000; }
  </style>
</head>
<body>
  <div style="width: 100%;">

    <table style="width: 100%; border: 1pt solid #1e3a8a; border-collapse: collapse;">
      <tr>
        <td style="padding: 8pt 10pt; width: 62%;">
          <p style="margin: 0; font-size: 14pt; font-weight: bold; color: #1e3a8a; letter-spacing: 0.5pt;">${escapeHtml(c.nom.toUpperCase())}</p>
          ${c.adresse ? `<p style="margin: 2pt 0 0 0; font-size: 9.5pt; color: #333;">${escapeHtml(c.adresse)}</p>` : ''}
          ${c.telephone ? `<p style="margin: 1pt 0 0 0; font-size: 9.5pt; color: #333;">Tel : ${escapeHtml(c.telephone)}</p>` : ''}
          ${c.email ? `<p style="margin: 1pt 0 0 0; font-size: 9.5pt; color: #333;">Email : ${escapeHtml(c.email)}</p>` : ''}
        </td>
        <td style="padding: 8pt 10pt; width: 38%; text-align: right; vertical-align: middle;">
          <p style="margin: 0; font-size: 16pt; font-weight: bold; letter-spacing: 1pt; color: #000;">FACTURE</p>
          <p style="margin: 4pt 0 0 0; font-size: 11pt; font-weight: bold; color: #1e3a8a;">N&#176; ${escapeHtml(m.facture.numero)}</p>
        </td>
      </tr>
    </table>


    <table style="width: 100%; margin-top: 12pt; border-collapse: collapse;">
      <tr>
        <td style="width: 50%; vertical-align: top; padding-right: 8pt;">
          <table style="width: 100%; border: 0.5pt solid #bbb; border-collapse: collapse;">
            <tr><td colspan="2" style="background: #1e3a8a; color: #fff; padding: 4pt 6pt; font-size: 9.5pt; font-weight: bold;">FACTURE A</td></tr>
            <tr><td style="padding: 4pt 6pt; font-size: 10pt; width: 35%;">Patient :</td><td style="padding: 4pt 6pt; font-size: 10pt; font-weight: bold;">${escapeHtml(m.patient.nom)}</td></tr>
            ${m.patient.adresse ? `<tr><td style="padding: 4pt 6pt; font-size: 10pt;">Adresse :</td><td style="padding: 4pt 6pt; font-size: 10pt;">${escapeHtml(m.patient.adresse)}</td></tr>` : ''}
            ${m.patient.telephone ? `<tr><td style="padding: 4pt 6pt; font-size: 10pt;">Telephone :</td><td style="padding: 4pt 6pt; font-size: 10pt;">${escapeHtml(m.patient.telephone)}</td></tr>` : ''}
            ${m.patient.dateNaissance ? `<tr><td style="padding: 4pt 6pt; font-size: 10pt;">Ne(e) le :</td><td style="padding: 4pt 6pt; font-size: 10pt;">${escapeHtml(m.patient.dateNaissance)}</td></tr>` : ''}
          </table>
        </td>
        <td style="width: 50%; vertical-align: top;">
          <table style="width: 100%; border: 0.5pt solid #bbb; border-collapse: collapse;">
            <tr><td colspan="2" style="background: #1e3a8a; color: #fff; padding: 4pt 6pt; font-size: 9.5pt; font-weight: bold;">INFORMATIONS</td></tr>
            <tr><td style="padding: 4pt 6pt; font-size: 10pt; width: 45%;">Date facture :</td><td style="padding: 4pt 6pt; font-size: 10pt; font-weight: bold;">${escapeHtml(m.facture.date)}</td></tr>
            ${m.facture.echeance ? `<tr><td style="padding: 4pt 6pt; font-size: 10pt;">Echeance :</td><td style="padding: 4pt 6pt; font-size: 10pt;">${escapeHtml(m.facture.echeance)}</td></tr>` : ''}
            <tr><td style="padding: 4pt 6pt; font-size: 10pt;">Statut :</td><td style="padding: 4pt 6pt; font-size: 10pt; text-transform: uppercase;">${escapeHtml(m.facture.statut)}</td></tr>
          </table>
        </td>
      </tr>
    </table>

    <table style="width: 100%; margin-top: 12pt; border-collapse: collapse;">
      <thead>
        <tr style="background: #1e3a8a; color: #fff;">
          <th style="padding: 6pt; font-size: 10pt; text-align: left;">Designation</th>
          <th style="padding: 6pt; font-size: 10pt; text-align: center; width: 45pt;">Qte</th>
          <th style="padding: 6pt; font-size: 10pt; text-align: right; width: 85pt;">Prix unitaire</th>
          <th style="padding: 6pt; font-size: 10pt; text-align: right; width: 90pt;">Total</th>
        </tr>
      </thead>
      <tbody>${lignesHtml}</tbody>
    </table>

    <table style="width: 100%; margin-top: 10pt; border-collapse: collapse;">
      <tr>
        <td style="width: 55%;"></td>
        <td style="width: 45%;">
          <table style="width: 100%; border: 0.5pt solid #bbb; border-collapse: collapse;">
            <tr><td style="padding: 4pt 6pt; font-size: 10pt;">Sous-total</td><td style="padding: 4pt 6pt; font-size: 10pt; text-align: right;">${escapeHtml(formatMontant(m.totaux.sousTotal))} ${escapeHtml(m.devise)}</td></tr>
            ${m.totaux.remise > 0 ? `<tr><td style="padding: 4pt 6pt; font-size: 10pt;">Remise</td><td style="padding: 4pt 6pt; font-size: 10pt; text-align: right;">- ${escapeHtml(formatMontant(m.totaux.remise))} ${escapeHtml(m.devise)}</td></tr>` : ''}
            <tr style="background: #eef2f9;"><td style="padding: 5pt 6pt; font-size: 11pt; font-weight: bold;">TOTAL A PAYER</td><td style="padding: 5pt 6pt; font-size: 11pt; font-weight: bold; text-align: right;">${escapeHtml(formatMontant(m.totaux.total))} ${escapeHtml(m.devise)}</td></tr>
            <tr><td style="padding: 4pt 6pt; font-size: 10pt;">Deja paye</td><td style="padding: 4pt 6pt; font-size: 10pt; text-align: right; color: #166534;">${escapeHtml(formatMontant(m.totaux.paye))} ${escapeHtml(m.devise)}</td></tr>
            <tr><td style="padding: 4pt 6pt; font-size: 10pt; font-weight: bold;">Reste a payer</td><td style="padding: 4pt 6pt; font-size: 10pt; font-weight: bold; text-align: right; color: #b91c1c;">${escapeHtml(formatMontant(m.totaux.reste))} ${escapeHtml(m.devise)}</td></tr>
          </table>
        </td>
      </tr>
    </table>

    ${paiementsHtml}

    ${m.facture.notes ? `<p style="margin: 12pt 0 0 0; font-size: 9.5pt; font-style: italic; color: #333;">${escapeHtml(m.facture.notes)}</p>` : ''}

    <table style="width: 100%; margin-top: 30pt; border-collapse: collapse;">
      <tr>
        <td style="width: 50%;"></td>
        <td style="width: 50%; text-align: center;">
          <p style="margin: 0; font-size: 9.5pt; font-weight: bold; color: #1e3a8a; text-transform: uppercase;">${escapeHtml(c.medecinDirecteur || 'Le Responsable')}</p>
          <div style="height: 45pt;"></div>
          <p style="margin: 0; font-size: 8.5pt; color: #666;">Signature / Cachet</p>
        </td>
      </tr>
    </table>

    <div style="border-top: 0.5pt solid #999; margin-top: 16pt; padding-top: 4pt; text-align: center;">
      <p style="margin: 0; font-size: 8pt; color: #444;">Document genere automatiquement - ${escapeHtml(c.nom)}</p>
    </div>

  </div>
</body>
</html>`;

  // Le BOM UTF-8 est indispensable : sans lui Word interprète le .doc en ANSI
  // et les accents ressortissent dégradés.
  const blob = new Blob(['﻿' + documentHtml], {
    type: 'application/msword;charset=utf-8',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Facture ${safeFileName(m.facture.numero)}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}


/* ------------------------------------------------------------------ */
/* Export PDF                                                          */
/* ------------------------------------------------------------------ */

export function exportInvoiceToPdf(invoice, settings = {}) {
  if (!invoice) throw new Error('Facture introuvable');

  const m = buildModel(invoice, settings);
  const c = m.centre;

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 18;

  // ── En-tête établissement + bloc FACTURE ──
  doc.setDrawColor(...NAVY);
  doc.setLineWidth(0.6);
  doc.rect(14, y - 5, pageWidth - 28, 24);

  doc.setTextColor(...NAVY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(c.nom.toUpperCase(), 18, y + 1);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 60, 60);
  const contact = [c.adresse, c.telephone && `Tel : ${c.telephone}`, c.email]
    .filter(Boolean)
    .join('  ·  ');
  if (contact) doc.text(contact, 18, y + 6.5);

  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('FACTURE', pageWidth - 18, y, { align: 'right' });

  doc.setFontSize(10);
  doc.setTextColor(...NAVY);
  doc.text(`N° ${m.facture.numero}`, pageWidth - 18, y + 6, { align: 'right' });

  y += 26;

  // ── Blocs patient / informations ──
  const colWidth = (pageWidth - 32) / 2;

  doc.setFillColor(...NAVY);
  doc.rect(14, y, colWidth, 6, 'F');
  doc.rect(16 + colWidth + 2, y, colWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('FACTURE A', 17, y + 4.2);
  doc.text('INFORMATIONS', 19 + colWidth, y + 4.2);

  const leftRows = [
    ['Patient', m.patient.nom],
    ...(m.patient.adresse ? [['Adresse', m.patient.adresse]] : []),
    ...(m.patient.telephone ? [['Telephone', m.patient.telephone]] : []),
    ...(m.patient.dateNaissance ? [['Ne(e) le', m.patient.dateNaissance]] : []),
  ];
  const rightRows = [
    ['Date facture', m.facture.date],
    ...(m.facture.echeance ? [['Echeance', m.facture.echeance]] : []),
    ['Statut', String(m.facture.statut).toUpperCase()],
  ];

  const rowsHeight = Math.max(leftRows.length, rightRows.length) * 5 + 2;

  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.2);
  doc.rect(14, y, colWidth, rowsHeight);
  doc.rect(16 + colWidth + 2, y, colWidth, rowsHeight);

  const drawRows = (rows, offsetX) => {
    let rowY = y + 11;
    doc.setFontSize(8.5);
    rows.forEach(([label, value]) => {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(110, 110, 110);
      doc.text(label, offsetX, rowY);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(20, 20, 20);
      doc.text(String(value ?? ''), offsetX + 32, rowY);
      rowY += 5;
    });
  };

  drawRows(leftRows, 17);
  drawRows(rightRows, 19 + colWidth);

  y += rowsHeight + 8;

  // ── Lignes facturées ──
  autoTable(doc, {
    startY: y,
    head: [['Designation', 'Qte', 'Prix unitaire', 'Total']],
    body: m.lignes.length
      ? m.lignes.map((l) => [
          l.designation,
          String(l.quantite),
          formatMontant(l.prixUnitaire),
          formatMontant(l.total),
        ])
      : [['- Aucune ligne facturée -', '', '', '']],
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2, lineColor: [200, 200, 200], lineWidth: 0.1 },
    headStyles: { fillColor: NAVY, textColor: 255, fontStyle: 'bold', halign: 'left' },
    columnStyles: {
      1: { halign: 'center', cellWidth: 14 },
      2: { halign: 'right', cellWidth: 28 },
      3: { halign: 'right', cellWidth: 30 },
    },
    margin: { left: 14, right: 14 },
  });

  y = doc.lastAutoTable.finalY + 7;

  // ── Totaux ──
  const totalsX = pageWidth - 14 - 80;
  const totals = [
    ['Sous-total', `${formatMontant(m.totaux.sousTotal)} ${m.devise}`, 'normal'],
    ...(m.totaux.remise > 0
      ? [['Remise', `- ${formatMontant(m.totaux.remise)} ${m.devise}`, 'normal']]
      : []),
    ['TOTAL A PAYER', `${formatMontant(m.totaux.total)} ${m.devise}`, 'total'],
    ['Deja paye', `${formatMontant(m.totaux.paye)} ${m.devise}`, 'paye'],
    ['Reste a payer', `${formatMontant(m.totaux.reste)} ${m.devise}`, 'reste'],
  ];

  totals.forEach(([label, value, kind]) => {
    if (kind === 'total') {
      doc.setFillColor(238, 242, 249);
      doc.rect(totalsX - 2, y - 3.6, 82, 7, 'F');
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(kind === 'total' ? 10 : 8.5);
    if (kind === 'total') doc.setTextColor(...NAVY);
    else if (kind === 'paye') doc.setTextColor(22, 101, 52);
    else if (kind === 'reste') doc.setTextColor(185, 28, 28);
    else doc.setTextColor(70, 70, 70);

    doc.text(label, totalsX, y);

    doc.setTextColor(20, 20, 20);
    doc.text(value, pageWidth - 16, y, { align: 'right' });

    y += kind === 'total' ? 7 : 5;
  });

  y += 6;

  // ── Règlements ──
  if (m.paiements.length) {
    if (y > pageHeight - 70) {
      doc.addPage();
      y = 20;
    }
    autoTable(doc, {
      startY: y,
      head: [['Reglements', 'Date', 'Montant']],
      body: m.paiements.map((p) => [
        String(p.transaction_reference || p.payment_method || 'Paiement'),
        formatFrenchDate(p.payment_date || p.created_at),
        `${formatMontant(p.amount)} ${m.devise}`,
      ]),
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2, lineColor: [200, 200, 200], lineWidth: 0.1 },
      headStyles: { fillColor: NAVY, textColor: 255, fontStyle: 'bold' },
      columnStyles: { 2: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  if (m.facture.notes) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(80, 80, 80);
    doc.text(doc.splitTextToSize(m.facture.notes, pageWidth - 28), 14, y);
    y += 6;
  }

  // ── Signature (nouvelle page si la place manque) ──
  if (y > pageHeight - 45) {
    doc.addPage();
    y = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...NAVY);
  doc.text((c.medecinDirecteur || 'Le Responsable').toUpperCase(), pageWidth - 16, y, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(130, 130, 130);
  doc.text('Signature / Cachet', pageWidth - 16, y + 22, { align: 'right' });

  // ── Pied de page sur toutes les pages ──
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.2);
    doc.line(14, pageHeight - 14, pageWidth - 14, pageHeight - 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 120, 120);
    doc.text(`Document genere automatiquement - ${c.nom}`, 14, pageHeight - 10);
    doc.text(`Page ${p} / ${pages}`, pageWidth - 14, pageHeight - 10, { align: 'right' });
  }

  doc.save(`Facture ${safeFileName(m.facture.numero)}.pdf`);
}

