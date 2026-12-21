import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { FALLBACK_LANGUAGES } from '@/lib/catalog-metadata';
import { LENS_LANG_KEY, LENS_ON_KEY, lens, lensOn } from '@/lib/lens';

/** Settings block for Lok Lens: on or off, which language, and the words saved from the Lens. */
export function LensSettings() {
  const [on, setOn] = useState(lensOn);
  const [lang, setLang] = useState(() => { try { return localStorage.getItem(LENS_LANG_KEY) ?? 'es'; } catch { return 'es'; } });
  const [saved, setSaved] = useState(() => lens()?.bank() ?? []);
  const apply = () => { window.setTimeout(() => { window.dispatchEvent(new Event('lok-lens-change')); lens()?.refresh(); }, 0); };
  return (
    <div className="space-y-2 py-2" data-lok-lens-off>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium leading-tight">Lok Lens: swipe to translate</p>
          <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">Slide a finger across English words on a reading screen to see them in the language you study. It stays off on quizzes so the answers are never given away.</p>
        </div>
        <Switch aria-label="Lok Lens" checked={on} onCheckedChange={(v) => { try { localStorage.setItem(LENS_ON_KEY, v ? 'on' : 'off'); } catch { /* private mode */ } setOn(v); apply(); }} />
      </div>
      <label className="block text-xs font-bold">Language to learn
        <select value={lang} onChange={(e) => { try { localStorage.setItem(LENS_LANG_KEY, e.target.value); } catch { /* private mode */ } setLang(e.target.value); apply(); }} className="mt-1 block w-full min-h-12 rounded-xl border bg-background p-3 text-base">
          {FALLBACK_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
        </select>
      </label>
      {saved.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-xs font-bold">Saved from the Lens ({saved.length})</p>
          <ul className="mt-1 space-y-1 text-sm">
            {saved.slice(0, 30).map((w) => (
              <li key={w.at} className="flex items-center justify-between gap-2">
                <span>{w.en} <span className="opacity-60">=</span> {w.to}</span>
                <button type="button" className="min-h-11 min-w-11 text-xs font-bold text-primary hover:underline" aria-label={`Remove ${w.en}`} onClick={() => { lens()?.removeSaved(w.at); setSaved(lens()?.bank() ?? []); }}>Remove</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
