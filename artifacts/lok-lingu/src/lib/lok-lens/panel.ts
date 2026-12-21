// VENDORED from Lok-EcoSystsem/lok-lens -- DO NOT EDIT HERE. Edit the package and run sync-lens.sh.
// Lok Lens control panel: switch it on, choose which language the text is in and which one you are learning (with a swap arrow),
// pick a mode, type anything to translate, practise saved words. Plain DOM, so any app can drop it into a settings screen.
import type { LensMode, Saved } from './engine.ts';
import { langName, LENS_LANGS, type LensLang } from './packs.ts';
import type { Pack } from './match.ts';
import { deviceState, translateText, type DeviceState, type Translated } from './translate.ts';

export interface PanelStrings {
  title: string; note: string; from: string; to: string; swap: string; mode: string; modeGlance: string; modeGuess: string; modeParallel: string; drip: string; dripNote: string;
  tryTitle: string; tryHint: string; tryButton: string; tryHear: string; tryWorking: string; tryKnown: string; tryDevice: string; tryWords: string; tryNone: string; tryUnknown: string; tryGetDevice: string; tryClear: string;
  bankTitle: string; bankNone: string; remove: string; practice: string; reveal: string; knew: string; again: string; done: string; left: string;
  gapTitle: string; gapCopy: string; gapCopied: string; sameLang: string;
}
export interface PanelHost {
  strings: PanelStrings;
  langs?: LensLang[];
  /** The current settings. `to` of '' means Lens is off. */
  get(): { on: boolean; from: string; to: string; mode: LensMode; drip: boolean };
  set(p: Partial<{ on: boolean; from: string; to: string; mode: LensMode; drip: boolean }>): void;
  getPack(from: string, to: string): Promise<Pack | null>;
  bank(): Saved[]; removeSaved(at: number): void;
  gaps?(): string[];
  speakLang?(code: string): string;
  /** Called after any change so the app can refresh the Lens engine. */
  changed?(): void;
}
export interface Panel { destroy(): void; render(): void }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4,8.5L19,8.5M15.5,5L19,8.5L15.5,12M20,15.5L5,15.5M8.5,12L5,15.5L8.5,19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CSS = `
.lok-lens-panel{display:grid;gap:.9rem;font:inherit}
.lok-lens-panel .lp-row{display:flex;align-items:center;justify-content:space-between;gap:1rem}
.lok-lens-panel .lp-note{margin:.15rem 0 0;font-size:.78rem;opacity:.7;line-height:1.35}
.lok-lens-panel h4{margin:0;font-size:.85rem}
.lok-lens-panel .lp-pair{display:grid;grid-template-columns:1fr auto 1fr;gap:.5rem;align-items:end}
.lok-lens-panel label{display:grid;gap:.25rem;font-size:.75rem;font-weight:700}
.lok-lens-panel select,.lok-lens-panel textarea{box-sizing:border-box;width:100%;min-height:44px;border-radius:12px;border:1.5px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:1rem;padding:.55rem .7rem}
.lok-lens-panel textarea{min-height:5.5rem;resize:vertical}
.lok-lens-panel button{min-width:44px;min-height:44px;padding:0 .9rem;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.4rem;transition:background .15s,transform .1s}
.lok-lens-panel button:hover,.lok-lens-panel button:focus-visible{background:var(--lens-hl,rgba(255,196,80,.45))}
.lok-lens-panel button:active{transform:scale(.96)}.lok-lens-panel button:disabled{opacity:.5;cursor:default}
.lok-lens-panel button.lp-swap{padding:0;width:48px;transition:transform .25s}.lok-lens-panel button.lp-swap.spin{transform:rotate(180deg)}
.lok-lens-panel .lp-switch{appearance:none;width:3rem;height:1.7rem;border-radius:999px;border:1.5px solid currentColor;position:relative;cursor:pointer;background:transparent;flex:none;transition:background .2s}
.lok-lens-panel .lp-switch::after{content:'';position:absolute;top:2px;left:2px;width:calc(1.7rem - 7px);height:calc(1.7rem - 7px);border-radius:50%;background:currentColor;transition:transform .2s}
.lok-lens-panel .lp-switch:checked{background:var(--lens-hl,rgba(255,196,80,.55))}.lok-lens-panel .lp-switch:checked::after{transform:translateX(1.3rem)}
.lok-lens-panel .lp-switch:focus-visible{outline:2px solid var(--lens-accent,#e8892b);outline-offset:2px}
.lok-lens-panel .lp-modes{display:flex;gap:.4rem;flex-wrap:wrap}.lok-lens-panel .lp-modes button[aria-pressed=true]{background:var(--lens-hl,rgba(255,196,80,.55))}
.lok-lens-panel .lp-out{min-height:3rem;padding:.7rem;border-radius:12px;border:1.5px dashed currentColor;font-size:1.1rem;line-height:1.35}
.lok-lens-panel .lp-out small{display:block;margin-top:.4rem;font-size:.72rem;opacity:.7}
.lok-lens-panel ul{list-style:none;margin:.3rem 0 0;padding:0;display:grid;gap:.25rem}
.lok-lens-panel li{display:flex;align-items:center;justify-content:space-between;gap:.5rem}
.lok-lens-panel .lp-card{padding:.8rem;border-radius:14px;border:1.5px solid currentColor;display:grid;gap:.5rem;text-align:center}
.lok-lens-panel .lp-card .big{font-size:1.4rem;font-weight:700}
.lok-lens-panel .lp-actions{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center}
@media (prefers-reduced-motion:reduce){.lok-lens-panel *{transition:none!important}}`;

export function createLensPanel(root: HTMLElement, host: PanelHost): Panel {
  const S = host.strings, langs = host.langs ?? LENS_LANGS;
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  root.classList.add('lok-lens-panel'); root.setAttribute('data-lok-lens-off', '');
  let typed = '', out: Translated | null = null, working = false, dev: DeviceState = 'none', progress = 0;
  let practice: { queue: Saved[]; shown: boolean; total: number } | null = null;
  const opts = (sel: string) => langs.map((l) => `<option value="${l.code}" ${l.code === sel ? 'selected' : ''}>${esc(l.name)} (${esc(l.native)})</option>`).join('');
  const speak = (text: string, code: string) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = host.speakLang?.(code) ?? code; u.rate = .9; speechSynthesis.speak(u); } catch { /* no voice */ } };

  function render() {
    const g = host.get(), bank = host.bank().filter((b) => !b.p || b.p === `${g.from}>${g.to}`); const gaps = host.gaps?.() ?? [];
    const mode = (m: LensMode, label: string) => `<button type="button" data-lp="mode" data-v="${m}" aria-pressed="${g.mode === m}">${esc(label)}</button>`;
    root.innerHTML = `
      <div class="lp-row"><div><h4>${esc(S.title)}</h4><p class="lp-note">${esc(S.note)}</p></div><input type="checkbox" class="lp-switch" data-lp="on" role="switch" aria-label="${esc(S.title)}" ${g.on ? 'checked' : ''}></div>
      <div class="lp-pair"><label>${esc(S.from)}<select data-lp="from">${opts(g.from)}</select></label>
        <button type="button" class="lp-swap" data-lp="swap" aria-label="${esc(S.swap)}">${ARROW}</button>
        <label>${esc(S.to)}<select data-lp="to">${opts(g.to)}</select></label></div>
      <div><h4>${esc(S.mode)}</h4><div class="lp-modes" role="group" aria-label="${esc(S.mode)}">${mode('glance', S.modeGlance)}${mode('guess', S.modeGuess)}${mode('parallel', S.modeParallel)}</div></div>
      <label class="lp-row" style="font-weight:600"><span>${esc(S.drip)}<span class="lp-note" style="display:block">${esc(S.dripNote)}</span></span><input type="checkbox" class="lp-switch" data-lp="drip" role="switch" ${g.drip ? 'checked' : ''}></label>
      <div><h4>${esc(S.tryTitle)}</h4><p class="lp-note">${esc(S.tryHint)}</p>
        <textarea data-lp="text" aria-label="${esc(S.tryTitle)}" lang="${esc(g.from)}" placeholder="${esc(langName(g.from))}">${esc(typed)}</textarea>
        <div class="lp-actions" style="margin-top:.5rem"><button type="button" data-lp="go" ${working ? 'disabled' : ''}>${esc(working ? S.tryWorking + (progress ? ` ${Math.round(progress * 100)}%` : '') : S.tryButton)}</button>${dev === 'downloadable' ? `<button type="button" data-lp="getdev" ${working ? 'disabled' : ''}>${esc(S.tryGetDevice)}</button>` : ''}<button type="button" data-lp="clear">${esc(S.tryClear)}</button></div>
        <div class="lp-out" data-lp="out" role="status" aria-live="polite" lang="${esc(g.to)}">${out ? `${esc(out.text || S.tryNone)}<small>${esc(out.via === 'device' ? S.tryDevice : out.via === 'known' ? S.tryKnown : out.via === 'words' ? S.tryWords : '')}${out.unknown.length ? ` ${esc(S.tryUnknown)} ${esc(out.unknown.slice(0, 6).join(', '))}` : ''}</small>` : ''}</div>
        ${out?.text ? `<div class="lp-actions" style="margin-top:.4rem"><button type="button" data-lp="hear">${esc(S.tryHear)}</button></div>` : ''}</div>
      <div><h4>${esc(S.bankTitle)} (${bank.length})</h4>${bank.length ? `<ul>${bank.slice(0, 30).map((w) => `<li><span>${esc(w.en)} <span style="opacity:.6">=</span> <span lang="${esc(g.to)}">${esc(w.to)}</span></span><button type="button" data-lp="unsave" data-at="${w.at}" aria-label="${esc(S.remove)} ${esc(w.en)}">${esc(S.remove)}</button></li>`).join('')}</ul><div class="lp-actions" style="margin-top:.5rem"><button type="button" data-lp="practice">${esc(S.practice)}</button></div>` : `<p class="lp-note">${esc(S.bankNone)}</p>`}</div>
      ${practice ? practiceHtml() : ''}
      ${gaps.length ? `<div><h4>${esc(S.gapTitle)} (${gaps.length})</h4><p class="lp-note">${esc(gaps.slice(0, 8).join(', '))}</p><div class="lp-actions" style="margin-top:.4rem;justify-content:flex-start"><button type="button" data-lp="gaps">${esc(S.gapCopy)}</button></div></div>` : ''}`;
  }
  function practiceHtml() {
    const p = practice!; const card = p.queue[0];
    if (!card) return `<div class="lp-card" role="status"><div class="big">${esc(S.done)}</div><div class="lp-actions"><button type="button" data-lp="endpractice">${esc(S.tryClear)}</button></div></div>`;
    return `<div class="lp-card" role="group" aria-label="${esc(S.practice)}"><div class="lp-note">${esc(S.left)} ${p.queue.length}</div><div class="big">${esc(card.en)}</div>${p.shown ? `<div class="big" lang="${esc(host.get().to)}">${esc(card.to)}</div><div class="lp-actions"><button type="button" data-lp="knew">${esc(S.knew)}</button><button type="button" data-lp="again">${esc(S.again)}</button></div>` : `<div class="lp-actions"><button type="button" data-lp="show">${esc(S.reveal)}</button></div>`}</div>`;
  }
  const refresh = () => { host.changed?.(); };
  const keepFocus = (sel: string, fn: () => void) => { fn(); render(); root.querySelector<HTMLElement>(sel)?.focus(); };
  async function go(download: boolean) {
    const g = host.get(); const text = (root.querySelector<HTMLTextAreaElement>('textarea[data-lp=text]')?.value ?? typed); typed = text; if (!text.trim()) return;
    working = true; progress = 0; render();
    const pack = await host.getPack(g.from, g.to);
    out = await translateText(text, { pack, from: g.from, to: g.to, download, onProgress: (p) => { progress = p; } });
    working = false; render(); root.querySelector<HTMLElement>('[data-lp=go]')?.focus();
  }
  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-lp]'); if (!b) return; const a = b.dataset.lp, g = host.get();
    typed = root.querySelector<HTMLTextAreaElement>('textarea[data-lp=text]')?.value ?? typed;
    if (a === 'swap') { b.classList.toggle('spin'); host.set({ from: g.to, to: g.from }); out = null; dev = 'none'; render(); refresh(); void checkDevice(); root.querySelector<HTMLElement>('[data-lp=swap]')?.focus(); }
    else if (a === 'mode') { host.set({ mode: b.dataset.v as LensMode }); keepFocus(`[data-lp=mode][data-v=${b.dataset.v}]`, () => undefined); refresh(); }
    else if (a === 'go') void go(false);
    else if (a === 'getdev') void go(true);
    else if (a === 'clear') { typed = ''; out = null; render(); }
    else if (a === 'hear' && out) speak(out.text, g.to);
    else if (a === 'unsave') { host.removeSaved(Number(b.dataset.at)); render(); refresh(); }
    else if (a === 'practice') { const q = host.bank().filter((x) => !x.p || x.p === `${g.from}>${g.to}`).sort(() => Math.random() - .5); practice = { queue: q, shown: false, total: q.length }; render(); root.querySelector<HTMLElement>('[data-lp=show]')?.focus(); }
    else if (a === 'show' && practice) { practice.shown = true; render(); root.querySelector<HTMLElement>('[data-lp=knew]')?.focus(); }
    else if ((a === 'knew' || a === 'again') && practice) { const c = practice.queue.shift(); if (c && a === 'again') practice.queue.push(c); practice.shown = false; render(); root.querySelector<HTMLElement>('[data-lp=show],[data-lp=endpractice]')?.focus(); }
    else if (a === 'endpractice') { practice = null; render(); }
    else if (a === 'gaps') { const t = (host.gaps?.() ?? []).join('\n'); try { void navigator.clipboard.writeText(t); b.textContent = S.gapCopied; } catch { b.textContent = S.gapCopied; } }
  };
  const onChange = (e: Event) => {
    const el = e.target as HTMLInputElement | HTMLSelectElement; const a = el.dataset.lp, g = host.get();
    typed = root.querySelector<HTMLTextAreaElement>('textarea[data-lp=text]')?.value ?? typed;
    if (a === 'on') { host.set({ on: (el as HTMLInputElement).checked }); refresh(); }
    else if (a === 'drip') { host.set({ drip: (el as HTMLInputElement).checked }); refresh(); }
    else if (a === 'from' || a === 'to') {
      const v = el.value; const other = a === 'from' ? g.to : g.from;
      // Choosing the same language on both sides swaps the other side to what this one was.
      if (v === other) host.set(a === 'from' ? { from: v, to: g.from } : { to: v, from: g.to }); else host.set(a === 'from' ? { from: v } : { to: v });
      out = null; render(); refresh(); void checkDevice(); root.querySelector<HTMLElement>(`[data-lp=${a}]`)?.focus();
    }
  };
  async function checkDevice() { const g = host.get(); const d = await deviceState(g.from, g.to); if (d !== dev) { dev = d; if (!working) { typed = root.querySelector<HTMLTextAreaElement>('textarea[data-lp=text]')?.value ?? typed; render(); } } }
  root.addEventListener('click', onClick); root.addEventListener('change', onChange);
  render(); void checkDevice();
  return { render, destroy: () => { root.removeEventListener('click', onClick); root.removeEventListener('change', onChange); style.remove(); root.innerHTML = ''; root.classList.remove('lok-lens-panel'); } };
}
