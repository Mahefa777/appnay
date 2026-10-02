import { Page, sleep } from './cdp.mjs';

const page = await Page.open();
try {
  page.resetLogs();
  await page.goto('http://localhost:3000/', { waitMs: 4000 });
  console.log('URL :', await page.url());
  console.log('readyState :', await page.evalJs('document.readyState'));
  console.log('root innerHTML len :', await page.evalJs('(document.getElementById("root")||{}).innerHTML ? document.getElementById("root").innerHTML.length : "pas de #root"'));
  console.log('body innerHTML (800) :', await page.evalJs('document.body.innerHTML.slice(0,800)'));
  console.log('--- REPONSES ---');
  for (const r of page.responses) console.log(r.status, r.url.slice(0, 130));
  console.log('--- ECHECS ---', JSON.stringify(page.failedRequests));
  console.log('--- ERREURS ---'); console.log(page.errors.join('\n') || '(aucune)');
  console.log('--- CONSOLE ---'); console.log(page.console.slice(0, 30).map(c => c.type + ': ' + c.text).join('\n') || '(aucune)');
  await page.screenshot('01-smoke-2');
} finally {
  await page.close();
}
