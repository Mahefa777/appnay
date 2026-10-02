import { sleep } from './cdp.mjs';

export async function waitForText(page, needle, timeout = 25000, interval = 400) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const t = await page.bodyText();
    if (t && t.includes(needle)) return true;
    await sleep(interval);
  }
  return false;
}

export async function waitForAnyText(page, needles, timeout = 25000, interval = 400) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const t = await page.bodyText();
    if (t && needles.some((n) => t.includes(n))) return t;
    await sleep(interval);
  }
  return (await page.bodyText()) || '';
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
    const n = await page.evalJs(`document.querySelectorAll(${JSON.stringify(selector)}).length`);
    if (n > 0) return true;
    await sleep(interval);
  }
  return false;
}

export async function waitForTextGone(page, needle, timeout = 15000, interval = 400) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const t = await page.bodyText();
    if (!t || !t.includes(needle)) return true;
    await sleep(interval);
  }
  return false;
}

/** Compte les toasts (sonner) affichés et retourne leur texte. */
export async function toastTexts(page) {
  return page.evalJs(
    `[...document.querySelectorAll('[data-sonner-toast]')].map(e=>(e.innerText||'').replace(/\\n/g,' | ').trim())`
  );
}

/** Attend l'apparition d'un toast et retourne son texte. */
export async function waitForToast(page, timeout = 12000, interval = 300) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const t = await toastTexts(page);
    if (t && t.length) return t.join(' || ');
    await sleep(interval);
  }
  return '';
}

/** Attend un toast dont le texte correspond au motif donné. */
export async function waitForToastMatching(page, pattern, timeout = 15000, interval = 300) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const t = await toastTexts(page);
    const hit = (t || []).find((x) => pattern.test(x));
    if (hit) return hit;
    await sleep(interval);
  }
  const seen = await toastTexts(page);
  return '';
}

/** Nettoie le stockage local pour repartir d'un état vierge. */
export async function clearStorage(page, url = 'http://localhost:3000/') {
  await page.goto(url);
  await page.evalJs(`(() => { localStorage.clear(); sessionStorage.clear(); return 'OK'; })()`);
}

/** Retourne le texte de la réponse JSON/HTTP d'une requête API capturée. */
export async function interceptLastApi(page) {
  const list = (page.responses || []).filter((r) => r.url.includes('/api/'));
  return list.length ? list[list.length - 1] : null;
}

