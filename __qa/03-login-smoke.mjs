import { Page, sleep } from './cdp.mjs';

export async function waitForText(page, needle, timeout = 25000, interval = 400) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const t = await page.bodyText();
    if (t && t.includes(needle)) return true;
    await sleep(interval);
  }
  return false;
}

export async function waitForUrl(page, part, timeout = 25000, interval = 400) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const u = await page.url();
    if (u && u.includes(part)) return true;
    await sleep(interval);
  }
  return false;
}

export async function waitForSelector(page, selector, timeout = 25000, interval = 400) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const n = await page.evalJs(
      `document.querySelectorAll(${JSON.stringify(selector)}).length`
    );
    if (n > 0) return true;
    await sleep(interval);
  }
  return false;
}

const page = await Page.open();
try {
  page.resetLogs();
  await page.goto('http://localhost:3000/');
  await waitForText(page, 'Centre Médical', 30000);
  await sleep(1500);
  console.log('URL :', await page.url());
  console.log('--- TEXTE VISIBLE ---');
  console.log(await page.bodyText());
  console.log('--- CHAMPS ---');
  console.log(
    await page.evalJs(
      `[...document.querySelectorAll('input,select,textarea,button')].map(e=>(e.tagName+'['+(e.type||'')+'] id='+(e.id||'')+' ph='+(e.placeholder||'')+' txt='+(e.innerText||'').trim().slice(0,45))).join('\\n')`
    )
  );
  console.log('--- ERREURS JS ---');
  console.log(page.errors.join('\n') || '(aucune)');
  await page.screenshot('03-etab-login');
} finally {
  await page.close();
}
