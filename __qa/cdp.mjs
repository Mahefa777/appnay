/**
 * QA — Pilote navigateur minimal via Chrome DevTools Protocol (CDP).
 * Aucune dépendance externe : utilise le WebSocket global de Node >= 22.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

export const PORT = Number(process.env.QA_CDP_PORT || 9333);
const PROFILE = path.resolve('d:/www/Rossini/__qa/chrome-profile');
const SHOTS = path.resolve('d:/www/Rossini/__qa/screenshots');

function findBrowser() {
  for (const p of CHROME_PATHS) if (fs.existsSync(p)) return p;
  throw new Error('Aucun navigateur Chrome/Edge trouvé');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launchBrowser({ headless = true } = {}) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const exe = findBrowser();
  const args = [
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=' + PROFILE,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--window-size=1440,900',
    '--lang=fr-FR',
    'about:blank',
  ];
  if (headless) args.unshift('--headless=new');
  const proc = spawn(exe, args, { stdio: 'ignore' });
  let version = null;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      version = await r.json();
      break;
    } catch {
      await sleep(300);
    }
  }
  if (!version) throw new Error('Impossible de démarrer le navigateur (CDP injoignable)');
  return { proc, version };
}

class CdpConnection {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.url);
    await new Promise((res, rej) => {
      this.ws.onopen = res;
      this.ws.onerror = () => rej(new Error('WS error'));
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method) {
        for (const h of this.listeners.get(msg.method) || []) h(msg.params);
      }
    };
    return this;
  }
  on(method, handler) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(handler);
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          rej(new Error('Timeout CDP: ' + method));
        }
      }, 60000);
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}


export class Page {
  constructor(cdp) {
    this.cdp = cdp;
    this.console = [];
    this.errors = [];
    this.failedRequests = [];
    this.responses = [];
  }

  static async open({ headless = true } = {}) {
    const { proc, version } = await launchBrowser({ headless });
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const target = list.find((t) => t.type === 'page') || list[0];
    const cdp = await new CdpConnection(target.webSocketDebuggerUrl).connect();
    const page = new Page(cdp);
    page.proc = proc;
    page.version = version;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Log.enable');

    cdp.on('Runtime.consoleAPICalled', (p) => {
      page.console.push({
        type: p.type,
        text: (p.args || []).map((a) => a.value ?? a.description ?? a.type).join(' '),
      });
    });
    cdp.on('Runtime.exceptionThrown', (p) => {
      const d = p.exceptionDetails || {};
      page.errors.push(d.exception?.description || d.text || 'Exception inconnue');
    });
    cdp.on('Log.entryAdded', (p) => {
      const e = p.entry || {};
      if (e.level === 'error') page.errors.push(`[${e.source}] ${e.text}`);
      else page.console.push({ type: e.level, text: `[${e.source}] ${e.text}` });
    });
    cdp.on('Network.responseReceived', (p) => {
      page.responses.push({ url: p.response.url, status: p.response.status, type: p.type });
    });
    cdp.on('Network.loadingFailed', (p) => {
      page.failedRequests.push({ error: p.errorText, type: p.type });
    });
    await cdp.send('Page.navigate', { url: 'about:blank' });
    return page;
  }

  resetLogs() {
    this.console = [];
    this.errors = [];
    this.failedRequests = [];
    this.responses = [];
  }

  async goto(url, { waitMs = 1800 } = {}) {
    const loaded = new Promise((res) => {
      this.cdp.on('Page.loadEventFired', () => res());
      setTimeout(res, 20000);
    });
    await this.cdp.send('Page.navigate', { url });
    await loaded;
    await sleep(waitMs);
    return this;
  }

  async evalJs(expression) {
    const r = await this.cdp.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (r.exceptionDetails) {
      throw new Error('JS: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    }
    return r.result?.value;
  }

  /** Remplit un champ de façon compatible React (setter natif + événements). */
  async fill(selector, value) {
    const sel = JSON.stringify(selector);
    const val = JSON.stringify(value);
    return this.evalJs(`(() => {
      const el = document.querySelector(${sel});
      if (!el) return 'NOT_FOUND';
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
                  : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype
                  : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
      setter.call(el, ${val});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return 'OK';
    })()`);
  }

  /** Clique l'élément correspondant au sélecteur CSS. */
  async click(selector, { nth = 0 } = {}) {
    const sel = JSON.stringify(selector);
    return this.evalJs(`(() => {
      const els = [...document.querySelectorAll(${sel})].filter(e => e.getClientRects().length);
      const el = els[${nth}];
      if (!el) return 'NOT_FOUND';
      el.scrollIntoView({ block: 'center' });
      el.click();
      return 'OK';
    })()`);
  }

  /** Clique le premier élément visible contenant le texte demandé. */
  async clickText(text, { exact = false, tag = 'button,a,li,span,div,p,h3', nth = 0 } = {}) {
    const t = JSON.stringify(text);
    const tags = JSON.stringify(tag);
    return this.evalJs(`(() => {
      const want = ${t};
      const cands = [...document.querySelectorAll(${tags})].filter(e => {
        const txt = (e.innerText || e.textContent || '').trim();
        const ok = ${exact} ? txt === want : txt.includes(want);
        if (!ok) return false;
        if (e.tagName === 'DIV' && e.children.length > 0) return false;
        return e.getClientRects().length > 0;
      });
      const el = cands[${nth}];
      if (!el) return 'NOT_FOUND';
      el.scrollIntoView({ block: 'center' });
      el.click();
      return 'OK';
    })()`);
  }

  /** Trouve le bouton/élément cliquable visible contenant un texte. */
  async findClickable(text) {
    const t = JSON.stringify(text);
    return this.evalJs(`(() => {
      const want = ${t};
      const sel = 'button,a,[role=button],[role=tab],[role=menuitem],li,span,div,p,h1,h2,h3,h4,td,th,label';
      const cands = [...document.querySelectorAll(sel)].filter(e => {
        const txt = (e.innerText || e.textContent || '').trim();
        if (!txt.includes(want)) return false;
        if (!e.getClientRects().length) return false;
        return true;
      });
      return cands.slice(0, 6).map(e => e.tagName + ':' + (e.innerText||'').trim().slice(0, 70));
    })()`);
  }

  async bodyText() {
    return this.evalJs('document.body ? document.body.innerText : ""');
  }

  async url() {
    return this.evalJs('location.href');
  }

  async screenshot(name) {
    const r = await this.cdp.send('Page.captureScreenshot', { format: 'png' });
    const file = path.join(SHOTS, `${name}.png`);
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
    return file;
  }

  async setViewport(width, height) {
    await this.cdp.send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile: width < 600,
    });
  }

  async close() {
    this.cdp.close();
    try { this.proc.kill(); } catch {}
    await sleep(500);
  }
}


/** Journalisation des résultats de tests. */
export class Report {
  constructor(title) {
    this.title = title;
    this.rows = [];
  }
  add(id, scenario, expected, actual, status, notes = '') {
    this.rows.push({ id, scenario, expected, actual, status, notes });
    const icon = { PASS: 'OK  ', FAIL: 'FAIL', PARTIAL: 'PART', SKIP: 'SKIP' }[status] || '??  ';
    console.log(`${icon} [${id}] ${scenario} -> ${actual}`);
    return this;
  }
  pass(id, scenario, expected, actual = 'Conforme', notes = '') {
    return this.add(id, scenario, expected, actual, 'PASS', notes);
  }
  fail(id, scenario, expected, actual, notes = '') {
    return this.add(id, scenario, expected, actual, 'FAIL', notes);
  }
  partial(id, scenario, expected, actual, notes = '') {
    return this.add(id, scenario, expected, actual, 'PARTIAL', notes);
  }
  skip(id, scenario, expected, actual, notes = '') {
    return this.add(id, scenario, expected, actual, 'SKIP', notes);
  }
  summary() {
    const c = { PASS: 0, FAIL: 0, PARTIAL: 0, SKIP: 0 };
    for (const r of this.rows) c[r.status]++;
    return { total: this.rows.length, ...c };
  }
  save(file) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(
      file,
      JSON.stringify({ title: this.title, summary: this.summary(), rows: this.rows }, null, 2),
      'utf8'
    );
    const s = this.summary();
    console.log(
      `\n=== ${this.title} : ${s.total} tests | PASS=${s.PASS} FAIL=${s.FAIL} PARTIAL=${s.PARTIAL} SKIP=${s.SKIP} ===\n`
    );
    return s;
  }
}

export const API = 'http://127.0.0.1:8000/api';

/** Requête API directe (sans navigateur) pour tester le backend. */
export async function api(method, endpoint, { token, body, etabToken } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
    headers['X-Personnel-Token'] = token;
  }
  if (etabToken) headers['X-Etablissement-Token'] = etabToken;
  const res = await fetch(API + endpoint, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, ok: res.ok, data };
}

export { sleep };

