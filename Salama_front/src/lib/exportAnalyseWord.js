/**
 * Utilitaire d'exportation d'un résultat d'analyse vers un document Word (.doc / .docx compatible)
 * avec la mise en page exacte du Centre Médical (En-tête encadré, date de prélèvement, patient,
 * résultats d'analyses microbiologiques/médicales, bloc technicien, pied de page).
 */

function formatFrenchDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, '0');
  const months = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function exportAnalyseToWord(analyse, settings = {}) {
  if (!analyse) return;

  const nomCentre = settings?.nom_centre || 'CENTRE MEDICAL ROSSINI';
  const slogan = settings?.slogan || '« Aina Sarobidy ny Fahasalamana »';
  const telephone = settings?.telephone || '034 78 488 26 - 034 02 917 26';
  const medecinDirecteur = settings?.medecin_directeur || '';

  const datePrelevement = formatFrenchDate(analyse.date_analyse || new Date());
  const nomPatient = `${analyse.nom || ''} ${analyse.prenom || ''}`.trim();
  const sexe = analyse.sexe ? (analyse.sexe.toUpperCase().startsWith('F') ? 'F' : 'M') : '';
  const civilite = analyse.sexe && analyse.sexe.toUpperCase().startsWith('F') ? 'Mme' : 'Mr';
  const age = analyse.age ? `${analyse.age} ans` : '';
  const medecinPrescripteur = analyse.medecin_prescripteur || 'Dr RAKOTOZAFY Morin';
  const renseignementClinique = analyse.renseignement_clinique || '';
  const typeAnalyse = (analyse.type_analyse || 'MICROBIOLOGIE').toUpperCase();
  const technicien = analyse.technicien || 'TECHNICIEN SUPERIEUR EN BIOLOGIE MEDICALE';
  const conclusion = analyse.conclusion || '';

  // Formatage des examens et leurs résultats détaillés
  let examensHtml = '';
  if (analyse.examens && analyse.examens.length > 0) {
    analyse.examens.forEach((exam) => {
      const examTitle = (exam.nom_examen || 'EXAMEN').toUpperCase();
      let resultatContent = '';

      if (exam.resultat && exam.resultat.trim()) {
        const lines = exam.resultat.split('\n');
        lines.forEach((rawLine) => {
          const line = rawLine.trim();
          if (!line) {
            resultatContent += `<p style="margin: 4pt 0; font-size: 11pt;">&nbsp;</p>`;
            return;
          }

          // Si c'est un sous-titre de section (ex: "Sécrétion vaginale", "Examen cytologique", "Après culture", etc.)
          const isSectionHeader = !line.includes(':') || line.toLowerCase().startsWith('après culture') || line.toLowerCase().startsWith('examen') || line.toLowerCase().startsWith('antibiogramme') || line.toLowerCase().startsWith('sécrétion');
          
          if (isSectionHeader && !line.includes(' : ') && !line.includes(': ')) {
            resultatContent += `
              <p style="margin: 8pt 0 3pt 15pt; font-weight: bold; font-size: 11pt; color: #111;">
                ${escapeHtml(line)}
              </p>`;
          } else if (line.includes(':')) {
            const parts = line.split(':');
            const label = parts[0].trim();
            const value = parts.slice(1).join(':').trim();
            resultatContent += `
              <p style="margin: 2pt 0 2pt 30pt; font-size: 10.5pt; color: #222;">
                <span style="font-weight: 500;">${escapeHtml(label)} :</span> <span style="font-weight: normal;">${escapeHtml(value)}</span>
              </p>`;
          } else {
            resultatContent += `
              <p style="margin: 2pt 0 2pt 30pt; font-size: 10.5pt; color: #222;">
                ${escapeHtml(line)}
              </p>`;
          }
        });
      } else {
        resultatContent = `<p style="margin: 4pt 0 4pt 30pt; font-size: 10.5pt; color: #555; font-style: italic;">Résultats conformes / Non renseigné</p>`;
      }

      examensHtml += `
        <div style="margin-top: 14pt; margin-bottom: 12pt;">
          <p style="font-size: 11.5pt; font-weight: bold; text-decoration: underline; margin-bottom: 6pt; color: #000;">
            ${escapeHtml(examTitle)}
          </p>
          ${resultatContent}
        </div>
      `;
    });
  }

  // Section Conclusion / Antibiogramme si définie
  let conclusionHtml = '';
  if (conclusion && conclusion.trim()) {
    conclusionHtml = `
      <div style="margin-top: 14pt;">
        <p style="font-size: 11pt; font-weight: bold; margin-bottom: 3pt; color: #000;">Antibiogramme / Conclusion</p>
        <p style="margin-left: 15pt; font-size: 10.5pt; color: #222;">${escapeHtml(conclusion)}</p>
      </div>
    `;
  }

  const documentHtml = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <title>Résultats d'Analyses - ${escapeHtml(nomPatient)}</title>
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
    @page Section1 {
      size: 21.0cm 29.7cm; /* A4 */
      margin: 1.8cm 2.0cm 1.8cm 2.0cm;
      mso-header-margin: 36.0pt;
      mso-footer-margin: 36.0pt;
      mso-paper-source: 0;
    }
    div.Section1 {
      page: Section1;
      font-family: "Calibri", "Arial", "Helvetica", sans-serif;
    }
    body {
      font-family: "Calibri", "Arial", "Helvetica", sans-serif;
      font-size: 11pt;
      line-height: 1.25;
      color: #000000;
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    .header-box {
      border: 1.5pt solid #000000;
      padding: 6pt 10pt;
      text-align: center;
      display: inline-block;
    }
  </style>
</head>
<body>
<div class="Section1">

  <!-- EN-TÊTE -->
  <table style="width: 100%; margin-bottom: 12pt;">
    <tr>
      <td style="width: 52%; vertical-align: top;">
        <table style="border: 1.5pt solid #000; width: 95%; text-align: center;">
          <tr>
            <td style="padding: 6pt 8pt; text-align: center;">
              <p style="margin: 0; font-size: 11pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt;">${escapeHtml(nomCentre)}</p>
              <p style="margin: 2pt 0; font-size: 9.5pt; font-style: italic;">${escapeHtml(slogan)}</p>
              <p style="margin: 2pt 0 0 0; font-size: 9.5pt; font-weight: bold;">${escapeHtml(telephone)}</p>
            </td>
          </tr>
        </table>
      </td>
      <td style="width: 48%; vertical-align: top; text-align: right; padding-top: 10pt;">
        <p style="margin: 0; font-size: 11pt; font-weight: bold;">
          Prélèvement du : <span style="font-weight: normal;">${escapeHtml(datePrelevement)}</span>
        </p>
      </td>
    </tr>
  </table>

  <!-- INFORMATIONS PATIENT & PRESCRIPTEUR -->
  <div style="margin-top: 10pt; margin-bottom: 8pt; font-size: 10.5pt;">
    <table style="width: 100%;">
      <tr>
        <td style="width: 75%; vertical-align: top;">
          <p style="margin: 2pt 0;">
            <strong style="display: inline-block; width: 50pt;">Nom :</strong> ${escapeHtml(civilite)} ${escapeHtml(nomPatient)}
          </p>
        </td>
        <td style="width: 25%; vertical-align: top; text-align: right;">
          <p style="margin: 2pt 0;">
            <strong>Sexe :</strong> ${escapeHtml(sexe || 'F')}
          </p>
        </td>
      </tr>
      <tr>
        <td colspan="2" style="vertical-align: top;">
          <p style="margin: 2pt 0;">
            <strong style="display: inline-block; width: 50pt;">Age :</strong> ${escapeHtml(age || '23 ans')}
          </p>
        </td>
      </tr>
      <tr>
        <td colspan="2" style="vertical-align: top;">
          <p style="margin: 3pt 0 2pt 0;">
            <strong>Médecin Prescripteur :</strong> ${escapeHtml(medecinPrescripteur)}
          </p>
        </td>
      </tr>
      <tr>
        <td colspan="2" style="vertical-align: top;">
          <p style="margin: 2pt 0 4pt 0;">
            <strong>Renseignement clinique :</strong> ${escapeHtml(renseignementClinique || 'Leucorrhée')}
          </p>
        </td>
      </tr>
    </table>
  </div>

  <!-- LIGNE DE SÉPARATION -->
  <div style="border-top: 1.5pt solid #000; margin: 6pt 0 14pt 0;"></div>

  <!-- TITRE PRINCIPAL -->
  <div style="text-align: center; margin-bottom: 14pt;">
    <p style="margin: 0; font-size: 12pt; font-weight: bold; letter-spacing: 0.5pt;">RESULTATS D'ANALYSES</p>
    <p style="margin: 2pt 0 0 0; font-size: 11.5pt; font-weight: bold; text-decoration: underline; letter-spacing: 0.5pt;">${escapeHtml(typeAnalyse)}</p>
  </div>

  <!-- CORPS DES RESULTATS -->
  <div style="margin-bottom: 24pt; min-height: 280pt;">
    ${examensHtml}
    ${conclusionHtml}
  </div>

  <!-- SIGNATURE / TECHNICIEN -->
  <table style="width: 100%; margin-top: 30pt; margin-bottom: 25pt;">
    <tr>
      <td style="width: 50%;"></td>
      <td style="width: 50%; text-align: center;">
        <div style="display: inline-block; text-align: center;">
          <p style="margin: 0; font-size: 9.5pt; font-weight: bold; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.3pt;">
            ${escapeHtml(technicien)}
          </p>
          <div style="height: 35pt; margin-top: 5pt;">
            <!-- Emplacement Signature / Cachet -->
            <p style="margin: 0; color: #1e3a8a; font-size: 14pt; font-family: 'Brush Script MT', cursive, sans-serif; font-style: italic;">
              Laboratoire
            </p>
          </div>
        </div>
      </td>
    </tr>
  </table>

  <!-- PIED DE PAGE -->
  <div style="border-top: 1pt solid #000; margin-top: 15pt; padding-top: 4pt; text-align: center;">
    <p style="margin: 0; font-size: 8.5pt; font-style: italic; color: #111;">
      Chers Prescripteurs, nous vous remercions de votre aimable confiance. Analyses médicales disponibles à tous les paramètres.
    </p>
  </div>

</div>
</body>
</html>
`;

  // Création du Blob et téléchargement du document Word (.doc)
  const blob = new Blob(['\ufeff' + documentHtml], {
    type: 'application/msword;charset=utf-8',
  });

  const cleanNom = (analyse.nom || 'Patient').replace(/[^a-zA-Z0-9]/g, ' ');
  const datePart = analyse.date_analyse ? analyse.date_analyse.split('T')[0] : 'export';
  const cleanDate = datePart.replace(/-/g, ' ');
  const fileName = `Resultat Analyse ${cleanNom.trim()} ${cleanDate}.doc`;

  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}