import { api } from './cdp.mjs';

/** Compare : avec Bearer personnel-token dans Authorization. */
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync('d:/www/Rossini/__qa/session-qa.json', 'utf8'));

const urls = ['/patients', '/patients/1', '/dashboard/stats'];
for (const u of urls) {
  for (const mode of ['bearer', 'xpersonnel']) {
    const headers = { Accept: 'application/json' };
    if (mode === 'bearer') headers['Authorization'] = 'Bearer ' + S.pers_token;
    else headers['X-Personnel-Token'] = S.pers_token;
    const res = await fetch('http://127.0.0.1:8000/api' + u, { headers });
    const text = await res.text();
    console.log(`${res.status} [${mode}] ${u} ${text.slice(0, 90)}`);
  }
}
