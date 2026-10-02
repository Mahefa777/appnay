import { sleep } from './cdp.mjs';

/**
 * Sélection du calque de dialogue.
 *
 * La page patients superpose plusieurs `div.fixed.inset-0` visibles (toasts,
 * panneaux annexes) : prendre « le dernier » revient à inspecter une couche
 * vide. On retient donc le calque visible qui expose le plus de champs de
 * formulaire, et à défaut le dernier visible.
 */
const PICK = `const pick=()=>{
    const layers=[...document.querySelectorAll('div.fixed.inset-0')].filter(e=>e.getClientRects().length);
    if(!layers.length) return null;
    const scored=layers.map(l=>({l,n:l.querySelectorAll('input,select,textarea').length}));
    const withFields=scored.filter(s=>s.n>0).sort((a,b)=>b.n-a.n);
    return (withFields[0]||scored[scored.length-1]).l;
  };`;

/** Repère le panneau de dialogue réel (fixed inset-0 z-50) et liste ses champs. */
export function dialogFields(page) {
  return page.evalJs(`(()=>{
    ${PICK}
    const d=pick();
    if(!d) return 'NO_DIALOG';
    return [...d.querySelectorAll('input,select,textarea')].map((e,i)=>{
      const lab = e.id ? d.querySelector('label[for="'+e.id+'"]') : null;
      return i+' :: '+e.tagName+'['+(e.type||'')+'] :: id='+(e.id||'-')+' :: ph='+(e.placeholder||'-')+' :: lab='+(lab?lab.innerText.trim():'-');
    }).join('\\n');
  })()`);
}

/** Remplit un champ du dialogue par son index. */
export function fillDialogField(page, index, value) {
  return page.evalJs(`(()=>{
    ${PICK}
    const d=pick();
    if(!d) return 'NO_DIALOG';
    const els=[...d.querySelectorAll('input,select,textarea')];
    const el=els[${index}];
    if(!el) return 'NO_FIELD';
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
                : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto,'value').set.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    return 'OK';
  })()`);
}

/** Clique un bouton du dialogue par mot-clé. */
export function clickDialogButton(page, pattern, nth = 0) {
  return page.evalJs(`(()=>{
    ${PICK}
    const d=pick();
    if(!d) return 'NO_DIALOG';
    const re=${pattern};
    const btns=[...d.querySelectorAll('button')].filter(b=>re.test((b.innerText||'').trim()) && b.getClientRects().length);
    const b=btns[${nth}];
    if(!b) return 'NO_BUTTON:'+[...d.querySelectorAll('button')].map(x=>x.innerText.trim()).join('/');
    b.click();
    return 'OK';
  })()`);
}

/** Texte du dialogue courant. */
export function dialogText(page) {
  return page.evalJs(`(()=>{
    ${PICK}
    const d=pick();
    if(!d) return 'NO_DIALOG';
    return d.innerText;
  })()`);
}

/** Attente la fermeture du dialogue (l'interface peut être lente en dev). */
export async function waitForDialogGone(page, timeout = 25000, interval = 500) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const open = await page.evalJs(`[...document.querySelectorAll('div.fixed.inset-0')].filter(e=>e.getClientRects().length).length`);
    if (!open) return 'CLOSED';
    await sleep(interval);
  }
  return 'STILL_OPEN';
}

/** Ferme le dialogue (bouton X ou touche Echap). */
export async function closeDialog(page) {
  const r = await page.evalJs(`(()=>{
    ${PICK}
    const d=pick();
    if(!d) return 'NO_DIALOG';
    const btns=[...d.querySelectorAll('button')];
    const x=btns.find(b=>b.querySelector('svg') && b.className.includes('absolute'));
    if(x){ x.click(); return 'OK_X'; }
    return 'NO_CLOSE';
  })()`);
  await sleep(600);
  return r;
}
