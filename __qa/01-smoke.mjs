import { Page, sleep } from './cdp.mjs';

const page = await Page.open();
try {
  await page.goto('http://localhost:3000/');
  console.log('URL après chargement :', await page.url());
  const txt = await page.bodyText();
  console.log('--- TEXTE VISIBLE (extrait) ---');
  console.log(txt.slice(0, 1200));
  console.log('--- ERREURS JS ---');
  console.log(page.errors.join('\n') || '(aucune)');
  console.log('--- CHAMPS ---');
  console.log(await page.evalJs(`[...document.querySelectorAll('input,select,textarea,button')].map(e=>(e.tagName+'['+(e.type||'')+'] name='+(e.name||'')+' ph='+(e.placeholder||'')+' txt='+(e.innerText||'').trim().slice(0,40))).join('\\n')`));
  console.log('--- BOUTONS/VISIBLES ---');
  console.log(await page.findClickable('Accéder'));
  await page.screenshot('01-etablissement-login');
} finally {
  await page.close();
}
