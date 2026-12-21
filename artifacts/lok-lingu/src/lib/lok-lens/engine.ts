// VENDORED from Lok-EcoSystsem/lok-lens -- DO NOT EDIT HERE. Edit the package and run sync-lens.sh.
// Lok Lens engine: swipe a finger over words and see them in the language you are learning.
// UNIVERSAL: it never changes the page's text or markup, so it is safe inside React, Svelte or plain pages.
// A host (an app) passes in a LensHost: where Lens is allowed, which language, how to load a pack, its own strings.
import { lookup, sentenceAt, tokenize, type Hit, type Pack, type Tok } from './match.ts';
import { deviceTranslate } from './translate.ts';

export type LensMode = 'glance' | 'guess' | 'parallel';
export interface LensStrings { reveal: string; none: string; save: string; saved: string; close: string; speak: string; hint: string; machine: string; onDevice: string; wordByWord: string }
export interface LensHost {
  /** CSS selector of the text blocks that can be swiped (a "zone"). Only text inside these is touched. */
  target: string;
  /** CSS selector of places where Lens must stay off even inside a zone (quizzes, answers, buttons). */
  skip?: string;
  /** Language code the player is learning, or '' when Lens is off. */
  getLang(): string;
  /** Language the page text is written in (the player's own language). Default 'en'. Text in another explicit lang attribute is left alone. */
  getFrom?(): string;
  /** Load the pack that reads `from` and gives `to` (may be async). null means "no pack". */
  loadPack(to: string, from: string): Promise<Pack | null> | Pack | null;
  /** glance: the card shows the answer. guess: the card makes you guess first, then Reveal. parallel: always adds the whole translated sentence. */
  getMode?(): LensMode;
  /** Underline words you saved whenever they show up again while reading. */
  getDrip?(): boolean;
  /** Voice language for speech, e.g. 'es-ES'. */
  speakLang?(lang: string): string;
  strings: LensStrings;
  /** Storage key prefix, e.g. 'gab' gives 'gab.bank'. */
  prefix: string;
  /** Extra gate, e.g. false on a quiz page. Checked on every touch. */
  enabled?(): boolean;
  /** Where the card goes. Default: document.body. */
  portal?(): HTMLElement;
  /** Feel hooks: sound and haptics belong to the app. */
  feel?: { move?(): void; open?(found: boolean): void; saved?(): void };
  /** Draw the ink line. Default uses the browser's own animation; apps may pass anime.js here. */
  draw?(path: SVGPathElement, length: number): void;
  /** Called when a word is saved, so the app can sync it. */
  onSave?(entry: Saved): void;
  /** Called when something was not known, so the app can send it to the pack queue. */
  onGap?(text: string): void;
  /** Use the browser's on-device Translator when a model is already installed. Default true. */
  onDevice?: boolean;
}
export interface Saved { en: string; to: string; at: number; p?: string }
export interface Lens { close(): void; refresh(): void; destroy(): void; bank(): Saved[]; removeSaved(at: number): void }

/** The translated piece, picked out inside the whole translated sentence. */
const markPiece = (sentence: string, piece: string) => { const i = sentence.toLowerCase().indexOf(piece.toLowerCase()); return i < 0 || !piece ? esc(sentence) : `${esc(sentence.slice(0, i))}<mark>${esc(sentence.slice(i, i + piece.length))}</mark>${esc(sentence.slice(i + piece.length))}`; };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const slow = (ms: number) => new Promise<null>((r) => setTimeout(() => r(null), ms));
const SPEAK = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4,9.5L8,9.5L13,5.5L13,18.5L8,14.5L4,14.5Z" fill="currentColor"/><path d="M16,9L18,12L16,15M18.5,6.5L21.5,12L18.5,17.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const NEVER = 'button,a,input,select,textarea,summary,label,[contenteditable="true"],[data-lok-lens-off]';

const STYLES = (target: string) => `
html.lok-lens-on :is(${target}){touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
html.lok-lens-on :is(${target}):focus-visible{outline:2px solid var(--lens-accent,#e8892b);outline-offset:3px;border-radius:4px}
.lok-lens-hl{position:fixed;z-index:68;pointer-events:none;border-radius:4px;background:var(--lens-hl,rgba(255,196,80,.45));box-shadow:0 0 0 2px var(--lens-hl,rgba(255,196,80,.45))}
.lok-lens-hl.key{box-shadow:0 0 0 2px var(--lens-fg,#222)}
.lok-lens-card{position:fixed;z-index:70;box-sizing:border-box;padding:.8rem .9rem;border-radius:18px;background:var(--lens-bg,#fffaf2);color:var(--lens-fg,#222);border:1.5px solid var(--lens-fg,#222);box-shadow:0 10px 30px rgba(0,0,0,.25);max-height:calc(100vh - 16px);overflow:auto;font:inherit;line-height:1.3}
.lok-lens-card .to{font-size:1.35rem;font-weight:700;line-height:1.2}.lok-lens-card .from{opacity:.7}
.lok-lens-card .sent{margin:.25rem 0 0;font-weight:600}.lok-lens-card .note{margin:.25rem 0 0;font-size:.9rem}
.lok-lens-card ul{margin:.3rem 0 0;padding:0;list-style:none;font-size:.95rem}.lok-lens-card li{display:flex;justify-content:space-between;gap:.6rem}
.lok-lens-card .row{display:flex;align-items:center;gap:.5rem;margin-top:.5rem;flex-wrap:wrap}
.lok-lens-card button{min-width:44px;min-height:44px;padding:0 .8rem;border-radius:999px;border:1.5px solid var(--lens-fg,#222);background:transparent;color:inherit;font:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.lok-lens-card button:hover,.lok-lens-card button:focus-visible{background:var(--lens-hl,rgba(255,196,80,.45))}
.lok-lens-card button:active{transform:scale(.96)}.lok-lens-card button:disabled{opacity:.55;cursor:default}
.lok-lens-card mark{background:var(--lens-hl,rgba(255,196,80,.45));color:inherit;border-radius:3px;padding:0 .1em}
.lok-lens-card .guess{font-size:1.35rem;font-weight:700;opacity:1}.lok-lens-card .reveal{margin-top:.4rem}
::highlight(lok-lens-saved){text-decoration:underline wavy var(--lens-accent,#e8892b);text-underline-offset:3px}
.lok-lens-card .mt{margin:.4rem 0 0;font-size:.75rem;opacity:.6}
.lok-lens-ink{color:var(--lens-accent,#e8892b)}
@media (prefers-reduced-motion:reduce){.lok-lens-card,.lok-lens-card button{transition:none}}`;

type Pos = { node: Text; start: number; end: number };
interface Block { el: HTMLElement; text: string; toks: Tok[]; map: Pos[] }

/** The text of a block, with where every text node sits, so a character number can become a place on screen. */
function readBlock(el: HTMLElement, skip: string): Block {
  const map: Pos[] = []; let text = '';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest(`script,style,${skip}`) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) { map.push({ node: n, start: text.length, end: text.length + n.data.length }); text += n.data; }
  return { el, text, toks: tokenize(text), map };
}
const rangeFor = (b: Block, from: number, to: number): Range | null => {
  const a = b.map.find((m) => from >= m.start && from < m.end), z = b.map.find((m) => to > m.start && to <= m.end);
  if (!a || !z) return null; const r = document.createRange();
  r.setStart(a.node, from - a.start); r.setEnd(z.node, to - z.start); return r;
};
/** Which character of the block is under a screen point (the browser tells us where the caret would land). */
function charAt(b: Block, x: number, y: number): number {
  const d = document as Document & { caretPositionFromPoint?(x: number, y: number): { offsetNode: Node; offset: number } | null; caretRangeFromPoint?(x: number, y: number): Range | null };
  let node: Node | null = null, off = 0;
  const p = d.caretPositionFromPoint?.(x, y); if (p) { node = p.offsetNode; off = p.offset; }
  else { const r = d.caretRangeFromPoint?.(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
  const m = b.map.find((q) => q.node === node); return m ? m.start + off : -1;
}
const tokAt = (b: Block, ch: number) => { const i = b.toks.findIndex((t) => ch >= t.start && ch <= t.end); return i; };

export function createLens(host: LensHost): Lens {
  const ac = new AbortController(); const sig = { signal: ac.signal };
  const ls = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
  const K = { bank: `${host.prefix}.bank`, gaps: `${host.prefix}.lensgaps` };
  const S = host.strings, skip = host.skip ?? NEVER;
  const style = document.createElement('style'); style.textContent = STYLES(host.target); document.head.append(style);
  const packs = new Map<string, Pack | null>();
  const on = () => !!host.getLang() && (host.enabled?.() ?? true);
  const sync = () => document.documentElement.classList.toggle('lok-lens-on', on());
  const from = () => host.getFrom?.() ?? 'en', pair = () => `${from()}>${host.getLang()}`;
  const getPack = async () => { const k = pair(); if (!packs.has(k)) { try { packs.set(k, (await host.loadPack(host.getLang(), from())) ?? null); } catch { packs.set(k, null); } } return packs.get(k) ?? null; };

  // ---- word bank (on this device) ----
  const bank = (): Saved[] => { try { return JSON.parse(ls.get(K.bank) ?? '[]') as Saved[]; } catch { return []; } };
  const saveBank = (b: Saved[]) => ls.set(K.bank, JSON.stringify(b.slice(0, 300)));
  const logGap = (w: string) => { host.onGap?.(w); try { const g = JSON.parse(ls.get(K.gaps) ?? '[]') as string[]; if (!g.includes(w)) { g.unshift(w); ls.set(K.gaps, JSON.stringify(g.slice(0, 100))); } } catch { /* ignore */ } };

  // ---- zones: find the block under a finger, give keyboard access ----
  const blockOf = (t: EventTarget | null): HTMLElement | null => {
    const el = t instanceof Element ? t : (t as Node | null)?.parentElement ?? null; if (!el || !on()) return null;
    if (el.closest(NEVER) || el.closest(skip)) return null;
    const le = el.closest('[lang]'); const lg = le && le !== document.documentElement ? le.getAttribute('lang')?.toLowerCase() : null; if (lg && !lg.startsWith(from())) return null;
    return el.closest<HTMLElement>(host.target);
  };
  const mark = () => { sync(); drip(); document.querySelectorAll<HTMLElement>(host.target).forEach((el) => { if (el.closest(NEVER) || el.closest(skip) || !blockOf(el)) return; if (on()) { if (!el.hasAttribute('tabindex')) { el.tabIndex = 0; el.dataset.lokLens = '1'; } } else if (el.dataset.lokLens) { el.removeAttribute('tabindex'); delete el.dataset.lokLens; } }); };
  /** Drip: words you saved get a wavy underline when they come up again. Uses the browser's highlight layer, so nothing in the page changes. */
  function drip() {
    const reg = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights, HL = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight; if (!reg || !HL) return;
    const keys = new Set(bank().filter((e) => !e.p || e.p === pair()).map((e) => e.en).filter((w) => w && !/\s/.test(w)));
    if (!on() || !host.getDrip?.() || !keys.size) { reg.delete('lok-lens-saved'); return; }
    const ranges: Range[] = [];
    document.querySelectorAll<HTMLElement>(host.target).forEach((el) => { if (!blockOf(el)) return; const b = readBlock(el, skip); for (const t of b.toks) if (keys.has(t.norm)) { const r = rangeFor(b, t.start, t.end); if (r) ranges.push(r); } });
    reg.set('lok-lens-saved', new HL(...ranges));
  }
  let queued = 0; const refresh = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(mark); };
  const mo = new MutationObserver(refresh); mo.observe(document.body, { childList: true, subtree: true });
  addEventListener('storage', refresh, sig); refresh();

  // ---- highlight ----
  const hl: HTMLElement[] = [];
  const clearHl = () => { hl.splice(0).forEach((e) => e.remove()); };
  const paint = (b: Block, a: number, z: number, key = false) => {
    clearHl(); const lo = Math.min(a, z), hi = Math.max(a, z); const t0 = b.toks[lo], t1 = b.toks[hi]; if (!t0 || !t1) return null;
    const r = rangeFor(b, t0.start, t1.end); if (!r) return null;
    const rects = [...r.getClientRects()].filter((q) => q.width > 1);
    for (const q of rects) { const d = document.createElement('div'); d.className = `lok-lens-hl${key ? ' key' : ''}`; d.style.cssText = `left:${q.left - 2}px;top:${q.top}px;width:${q.width + 4}px;height:${q.height}px`; d.setAttribute('aria-hidden', 'true'); document.body.append(d); hl.push(d); }
    return r.getBoundingClientRect();
  };

  // ---- touch ----
  let drag: { b: Block; a: number; z: number; x: number; y: number; on: boolean; id: number } | null = null;
  document.addEventListener('pointerdown', (e) => {
    if (!on()) return;
    const el = blockOf(e.target);
    if (!el) { if (!(e.target as Element).closest?.('.lok-lens-card')) closeCard(); return; }
    closeCard(); clearHl();
    const b = readBlock(el, skip); const i = tokAt(b, charAt(b, e.clientX, e.clientY)); if (i < 0) return;
    drag = { b, a: i, z: i, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
  }, sig);
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy)) { drag.on = true; paint(drag.b, drag.a, drag.z); }
    if (!drag.on) return;
    const i = tokAt(drag.b, charAt(drag.b, e.clientX, e.clientY));
    if (i >= 0 && i !== drag.z) { drag.z = i; paint(drag.b, drag.a, drag.z); host.feel?.move?.(); }
  }, sig);
  const finish = (cancel: boolean) => {
    if (!drag) return; const d = drag; drag = null;
    if (cancel && !d.on) { clearHl(); return; }     // the page started to scroll: not ours
    show(d.b, Math.min(d.a, d.z), Math.max(d.a, d.z)).catch((err) => console.error('Lok Lens', err));
  };
  document.addEventListener('pointerup', () => finish(false), sig);
  document.addEventListener('pointercancel', () => finish(true), sig);

  // ---- keyboard: arrows move, Shift extends, Enter asks, Escape closes ----
  const kb = new WeakMap<HTMLElement, { k: number; anchor: number }>();
  document.addEventListener('keydown', (e) => {
    const el = (e.target as HTMLElement | null)?.closest?.(host.target) as HTMLElement | null | undefined;
    if (!el || !el.dataset.lokLens || !on()) { if (e.key === 'Escape') { closeCard(); clearHl(); } return; }
    const b = readBlock(el, skip); const n = b.toks.length; if (!n) return;
    const st = kb.get(el) ?? { k: 0, anchor: 0 };
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault(); st.k = Math.max(0, Math.min(n - 1, st.k + (e.key === 'ArrowRight' ? 1 : -1))); if (!e.shiftKey) st.anchor = st.k; kb.set(el, st); paint(b, st.anchor, st.k, true);
    } else if (e.key === 'Enter') { e.preventDefault(); kb.set(el, st); show(b, Math.min(st.anchor, st.k), Math.max(st.anchor, st.k)).catch((err) => console.error('Lok Lens', err)); }
    else if (e.key === 'Escape') { closeCard(); clearHl(); }
  }, sig);

  // ---- asking ----
  async function ask(pack: Pack, sentence: string, a: number, z: number): Promise<Hit | null> {
    let hit = lookup(pack, sentence, a, z);
    if (hit) { if (!hit.sentenceTo && host.getMode?.() === 'parallel' && host.onDevice !== false) hit = { ...hit, sentenceTo: (await Promise.race([deviceTranslate(from(), pack.lang, sentence), slow(3000)])) ?? undefined }; return hit; }
    // Tier 2: the browser's own translator, only if its model is already on this device. Never starts a download from a swipe.
    if (host.onDevice === false) return null;
    const toks = tokenize(sentence), part = sentence.slice(toks[a]!.start, toks[z]!.end);
    const [x, y] = await Promise.all([deviceTranslate(from(), pack.lang, part), deviceTranslate(from(), pack.lang, sentence)]);
    return x ? { tier: 1, from: part, to: x, sentenceTo: y ?? undefined, note: S.onDevice, first: a, last: z } : null;
  }

  // ---- the card ----
  let current: { hit: Hit; from: string } | null = null;
  const cardEl = () => document.querySelector<HTMLElement>('.lok-lens-card');
  function closeCard() { cardEl()?.remove(); document.querySelector('.lok-lens-ink')?.remove(); current = null; }
  async function show(b: Block, a: number, z: number) {
    const lang = host.getLang(); if (!lang || !on()) return; const pack = await getPack(); if (!pack) return;
    const t0 = b.toks[a], t1 = b.toks[z]; if (!t0 || !t1) return;
    const { s, at } = sentenceAt(b.text, t0.start); const sTok = tokenize(s);
    const first = sTok.findIndex((k) => k.start + at === t0.start), last = sTok.findIndex((k) => k.start + at === t1.start);
    const hit = first >= 0 && last >= first ? await ask(pack, s, first, last) : null;
    if (hit) { // snapping may widen the selection: show that on the words
      const a2 = b.toks.findIndex((k) => k.start === (sTok[hit.first]?.start ?? 0) + at); if (a2 >= 0) { a = a2; z = a2 + (hit.last - hit.first); }
    } else logGap(b.text.slice(t0.start, t1.end).toLowerCase());
    closeCard();
    const rect = paint(b, a, z); if (!rect) return;
    const phrase = b.text.slice(b.toks[a]!.start, b.toks[Math.min(z, b.toks.length - 1)]!.end);
    current = hit ? { hit, from: phrase } : null;
    const card = document.createElement('div'); card.className = 'lok-lens-card'; card.setAttribute('role', 'status');
    const L = ` lang="${esc(pack.lang)}"`;
    const guess = host.getMode?.() === 'guess';
    const sentHtml = hit?.sentenceTo ? `<p class="sent"${L}>${markPiece(hit.sentenceTo, hit.to)}</p>` : '';
    const answer = hit ? `<div class="to"${L}>${esc(hit.to)}</div><div class="from">${esc(phrase)}</div>${hit.gloss ? `<ul>${hit.gloss.map((g) => `<li><span>${esc(g[0])}</span><span${L}>${esc(g[1])}</span></li>`).join('')}</ul><p class="note">${esc(S.wordByWord)}</p>` : ''}${sentHtml}${hit.note ? `<p class="note">${esc(hit.note)}</p>` : ''}` : '';
    card.innerHTML = hit
      ? `${guess ? `<div class="from guess">${esc(phrase)}</div><button type="button" data-lens="reveal" class="reveal">${esc(S.reveal)}</button><div class="answer" hidden>${answer}</div>` : answer}<div class="row"><button type="button" data-lens="speak" aria-label="${esc(S.speak)}">${SPEAK}</button><button type="button" data-lens="save">${esc(S.save)}</button><button type="button" data-lens="close">${esc(S.close)}</button></div><p class="mt">${esc(S.machine)}</p>`
      : `<div class="to">${esc(S.none)}</div><div class="from">${esc(phrase)}</div><div class="row"><button type="button" data-lens="close">${esc(S.close)}</button></div>`;
    (host.portal?.() ?? document.body).append(card); place(card, rect); ink(rect);
    host.feel?.open?.(!!hit); card.setAttribute('aria-label', hit ? `${hit.to}. ${phrase}.` : S.none);
  }
  function place(card: HTMLElement, r: DOMRect) {
    const w = Math.min(320, innerWidth - 20); card.style.width = `${w}px`;
    const h = card.offsetHeight, above = r.top - h - 12 > 8;
    card.style.top = `${above ? r.top - h - 12 : Math.max(8, Math.min(r.bottom + 12, innerHeight - h - 8))}px`;
    card.style.left = `${Math.max(10, Math.min(innerWidth - w - 10, (r.left + r.right) / 2 - w / 2))}px`;
    if (!calm()) card.animate([{ opacity: 0, transform: `translateY(${above ? 14 : -14}px) scale(.92)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  }
  function ink(r: DOMRect) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); const y = r.bottom + 1;
    svg.setAttribute('class', 'lok-lens-ink'); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = `position:fixed;left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;pointer-events:none;z-index:69`;
    p.setAttribute('d', `M${r.left},${y} Q${(r.left + r.right) / 2},${y + 5} ${r.right},${y - 1}`); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '3'); p.setAttribute('stroke-linecap', 'round');
    svg.append(p); document.body.append(svg);
    const len = Math.max(10, r.width + 8); p.style.strokeDasharray = String(len); if (calm()) return;
    if (host.draw) host.draw(p, len); else p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
  document.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.lok-lens-card [data-lens]'); if (!btn) return;
    const act = btn.dataset.lens;
    if (act === 'close') { closeCard(); clearHl(); }
    else if (act === 'reveal') { btn.hidden = true; const a = cardEl()?.querySelector<HTMLElement>('.answer'); if (a) { a.hidden = false; cardEl()?.querySelector('.guess')?.remove(); } }
    else if (act === 'speak' && current) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(current.hit.to); u.lang = host.speakLang?.(host.getLang()) ?? host.getLang(); u.rate = .9; speechSynthesis.speak(u); } catch { /* no voice on this device */ } }
    else if (act === 'save' && current) {
      const all = bank(), en = current.from.toLowerCase(), to = current.hit.to;
      if (!all.some((x) => x.en === en && x.to === to)) { const entry = { en, to, at: Date.now(), p: pair() }; all.unshift(entry); saveBank(all); host.onSave?.(entry); }
      btn.textContent = S.saved; btn.disabled = true; host.feel?.saved?.(); refresh();
    }
  }, sig);
  document.addEventListener('scroll', (e) => { if ((e.target as Element | null)?.closest?.('.lok-lens-card')) return; if (cardEl()) { closeCard(); clearHl(); } }, { ...sig, capture: true, passive: true });

  return {
    close: () => { closeCard(); clearHl(); }, refresh,
    bank, removeSaved: (at) => saveBank(bank().filter((x) => x.at !== at)),
    destroy: () => { ac.abort(); mo.disconnect(); closeCard(); clearHl(); style.remove(); document.documentElement.classList.remove('lok-lens-on'); document.querySelectorAll<HTMLElement>('[data-lok-lens]').forEach((el) => { el.removeAttribute('tabindex'); delete el.dataset.lokLens; }); },
  };
}
