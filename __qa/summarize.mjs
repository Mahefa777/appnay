import fs from 'node:fs';

/** Résumé des derniers résultats de non-régression (logs PowerShell UTF-16). */
const dossier = 'd:/www/Rossini/__qa/logs';
const fichiers = fs.readdirSync(dossier).filter((f) => f.startsWith('reg-') && f.endsWith('.txt'));

for (const fichier of fichiers.sort()) {
  // Les redirections PowerShell écrivent en UTF-16 : on nettoie les NUL.
  const texte = fs.readFileSync(`${dossier}/${fichier}`, 'utf16le').replace(/\0/g, '');
  const resume = texte.match(/===.*PASS=\d+ FAIL=\d+[^\n]*/)?.[0] ?? '(pas de résumé)';
  console.log(`\n--- ${fichier}`);
  console.log('   ', resume.trim());
  for (const fail of texte.match(/FAIL \[[^\]]+\][^\n]*/g) ?? []) {
    console.log('   ', fail.trim());
  }
}