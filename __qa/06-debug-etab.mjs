import { Page, sleep } from './cdp.mjs';
import { waitForAnyText, clearStorage } from './helpers.mjs';

const page = await Page.open();
try {
  await clearStorage(page);
  await page.goto('http://localhost:3000/');
  await waitForAnyText(page, ["Code d'invitation", 'Nom complet ou Email'], 30000);

  // Compter les formulaires présents
  console.log('formulaires:', await page.evalJs(`document.querySelectorAll('form').length`));
  console.log('boutons onglets:', await page.evalJs(`[...document.querySelectorAll('form')].length + ' ; boutons=' + [...document.querySelectorAll('button')].map(b=>b.type+':'+b.innerText.trim()).join(' | ')`));

  console.log('--- clic sur Compte Admin ---');
  console.log(await page.clickText('Compte Admin', { tag: 'button' }));
  await sleep(1000);
  console.log('formulaires après bascule:', await page.evalJs(`document.querySelectorAll('form').length`));
  console.log(await page.evalJs(`[...document.querySelectorAll('form')].map((f,i)=>i+': '+[...f.querySelectorAll('input,button')].map(e=>e.tagName+'['+(e.type||'')+']').join(',')).join(' | ')`));

  page.resetLogs();
  await page.fill('input[type=email]', 'audit.qa@salama.mg');
  await page.fill('input[type=password]', 'audit1234');
  console.log('valeurs:', await page.evalJs(`JSON.stringify([...document.querySelectorAll('input')].map(i=>i.type+'='+i.value))`));
  console.log('clic submit:', await page.click('form button[type=submit]'));
  await sleep(6000);
  console.log('URL:', await page.url());
  console.log('--- requetes API ---');
  for (const r of page.responses.filter((x) => x.url.includes('8000'))) console.log(r.status, r.url);
  console.log('--- storage ---');
  console.log(await page.evalJs('JSON.stringify(Object.keys(localStorage))'));
  console.log('--- texte ---');
  console.log((await page.bodyText()).slice(0, 400).replace(/\n/g, ' | '));
  console.log('--- erreurs ---');
  console.log(page.errors.join('\n') || '(aucune)');
  await page.screenshot('06-debug-etab');
} finally {
  await page.close();
}
