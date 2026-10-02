import fs from 'node:fs';
import path from 'node:path';

/**
 * Vérifie la syntaxe des modules réellement servis par Vite (le navigateur
 * signalait « Unexpected identifier » sans fichier). On télécharge la version
 * transformée et on la passe à `node --check`.
 */
const MODULES = [
  'src/main.jsx',
  'src/App.jsx',
  'src/pages/TraitementPlanPage.jsx',
  'src/pages/TraitementsPage.jsx',
  'src/components/traitement/SignesVitauxHistory.jsx',
  'src/components/traitement/TraitementPlanView.jsx',
  'src/components/traitement/TraitementJourAccordion.jsx',
  'src/components/traitement/MedicamentLigne.jsx',
  'src/utils/traitementPlanUtils.js',
  'src/utils/traitementUtils.js',
  'src/config/periodes.config.js',
  'src/services/apiService.js',
];

const DOSSIER = 'd:/www/Rossini/__qa/tmp-modules';
fs.mkdirSync(DOSSIER, { recursive: true });

for (const module of MODULES) {
  const url = `http://localhost:3000/${module}`;
  try {
    const reponse = await fetch(url);
    const code = await reponse.text();
    const cible = path.join(DOSSIER, module.replace(/[\\/]/g, '__') + '.mjs');
    fs.writeFileSync(cible, code, 'utf8');

    const { execFileSync } = await import('node:child_process');
    try {
      execFileSync(process.execPath, ['--check', cible], { stdio: 'pipe' });
      console.log(`OK   ${module} (${code.length} car.)`);
    } catch (e) {
      const sortie = (e.stderr?.toString() || '').split('\n').slice(0, 6).join('\n     ');
      console.log(`FAIL ${module}\n     ${sortie}`);
    }
  } catch (e) {
    console.log(`ERR  ${module} : ${e.message}`);
  }
}