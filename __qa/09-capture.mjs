import { Page, sleep } from './cdp.mjs';
import { waitForUrl } from './helpers.mjs';
import fs from 'node:fs';

const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));
const page = await Page.open();
try {
  await page.goto('http://localhost:3000/');
  await page.evalJs(
    `(()=>{localStorage.setItem('etablissement_token',${JSON.stringify(S.etab_token)});` +
      `localStorage.setItem('personnel_token',${JSON.stringify(S.pers_token)});` +
      `localStorage.setItem('etablissement_data',${JSON.stringify(S.etab_data)});` +
      `localStorage.setItem('personnel_data',${JSON.stringify(S.pers_data)});` +
      `localStorage.setItem('etablissement_bound',${JSON.stringify(S.bound)});` +
      `return 'OK';})()`
  );
  for (const route of ['/dashboard', '/patients', '/consultations', '/traitements']) {
    page.resetLogs();
    await page.goto('http://localhost:3000' + route, { waitMs: 5000 });
    const text = await page.bodyText();
    console.log('================ ' + route + ' (' + text.length + ' car.) ================');
    console.log(text.slice(0, 4000));
    console.log('API fails:', JSON.stringify(page.responses.filter((r) => r.url.includes('/api/') && r.status >= 400).map((r) => r.status + ' ' + r.url.slice(-80))));
    console.log('JS errors:', page.errors.join(' | ').slice(0, 400) || '(aucune)');
  }
} finally {
  await page.close();
}
