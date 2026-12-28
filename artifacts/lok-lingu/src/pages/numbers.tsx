import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, Infinity as InfinityIcon, Mic, Pencil, Volume2, Plus, Minus } from 'lucide-react';
import { getGetLanguagesQueryKey, useGetLanguages } from '@workspace/api-client-react';
import { WORD_API_ENABLED } from '@/lib/word-api';
import { catalogTotal, catalogLanguageTotal, normalizeLanguagesData } from '@/lib/catalog-metadata';
import { cardinalLimit, COUNT_START_KEY, generateNumber, getCountingStart, parseCountingNumber, shiftCountingNumber } from '@/lib/number-words';
import { CUSTOM_SET_KEY, CUSTOM_ORDER_KEY } from '@/lib/wordset-storage';
import { speakWord, toLocale } from '@/lib/speech-utils';
import { detectCapabilities } from '@/lib/speech/capabilities';

export default function Numbers() {
  const [, navigate] = useLocation();
  const { data: apiLanguages } = useGetLanguages({ query: { enabled: WORD_API_ENABLED, queryKey: getGetLanguagesQueryKey() } });
  const languages = useMemo(() => normalizeLanguagesData(apiLanguages), [apiLanguages]);
  const [language, setLanguage] = useState(() => localStorage.getItem('lok-lingu-lang') || 'es');
  const [input, setInput] = useState(() => getCountingStart().toString());
  const [jump,setJump]=useState('1');
  const value = useMemo(() => parseCountingNumber(input), [input]);
  const result = useMemo(() => value === null ? null : generateNumber(value, language), [value, language]);
  const limit = cardinalLimit(language);
  const [voiceStatus,setVoiceStatus] = useState<'checking'|'available'|'unlisted'|'unavailable'>('checking');
  const [speechDetected,setSpeechDetected] = useState(false);
  useEffect(() => {
    const caps=detectCapabilities();
    setSpeechDetected(caps.hasWebSpeech && caps.hasMicrophone && !caps.isElectron);
    if (!window.speechSynthesis) { setVoiceStatus('unavailable'); return; }
    const update=()=>{
      const available=window.speechSynthesis.getVoices();
      const base=toLocale(language).split('-')[0].toLowerCase();
      setVoiceStatus(available.some(v=>v.lang.toLowerCase().split(/[-_]/)[0]===base) ? 'available' : available.length ? 'unlisted' : 'checking');
    };
    update();window.speechSynthesis.addEventListener('voiceschanged',update);
    return ()=>window.speechSynthesis.removeEventListener('voiceschanged',update);
  },[language]);
  const total = catalogTotal();
  const step = (direction:-1|1) => { if(value!==null){const next=shiftCountingNumber(value,BigInt(jump),direction);if(next!==null)setInput(next.toString());} };
  const localized = useMemo(() => { if(value===null)return '';try{return new Intl.NumberFormat(toLocale(language),{maximumFractionDigits:0}).format(value);}catch{return value.toString();} },[language,value]);
  function launch(mode: 'voice' | 'draw') {
    if (!result || value === null) return;
    localStorage.setItem(COUNT_START_KEY, value.toString());
    localStorage.setItem('lok-lingu-lang', language);
    localStorage.setItem('lok-lingu-cat', 'numbers');
    localStorage.setItem('lok-lingu-mode', mode);
    localStorage.removeItem(CUSTOM_SET_KEY);
    localStorage.removeItem(CUSTOM_ORDER_KEY);
    navigate(mode === 'voice' ? '/game' : '/draw');
  }
  return (
    <main className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={16}/> Arcade</button>
      <header className="rounded-3xl border border-primary/30 bg-primary/5 p-6 sm:p-8 overflow-hidden">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[.2em] text-primary font-bold"><InfinityIcon size={20}/> Number Lab</div>
        <h1 className="mt-3 font-black text-3xl sm:text-4xl tracking-tight">Count beyond the word list.</h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">Choose a language and any nonnegative whole number. Explore its written form, listen, then continue counting in your favorite arcade mode.</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-mono"><span className="rounded-full border px-3 py-1">{languages.filter(l => cardinalLimit(l.code) !== null).length} languages</span><span className="rounded-full border px-3 py-1">{total.toLocaleString('en-US')} vocabulary entries</span></div>
      </header>
      <section className="rounded-2xl border bg-card p-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold space-y-2">Language
            <select value={language} onChange={e => setLanguage(e.target.value)} className="block w-full min-w-0 bg-background border rounded-xl p-3">
              {languages.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold space-y-2">Starting number
            <input inputMode="numeric" value={input} onChange={e => setInput(e.target.value)} aria-invalid={value === null} className="block w-full min-w-0 bg-background border rounded-xl p-3 font-mono" placeholder="1" autoComplete="off" dir="auto"/>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {[0n,1n,100n,1000n,1000000n,1000000000n,1000000000000000n].map(n => <button key={n.toString()} onClick={() => setInput(n.toString())} className="px-3 py-1.5 text-xs font-mono rounded-full border hover:border-primary">{n.toLocaleString('en-US')}</button>)}
        </div>
        <div aria-live="polite" className="min-h-40 rounded-2xl bg-muted/30 border p-5 text-center flex flex-col items-center justify-center gap-2">
          {result ? <>
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">{result.reading === 'cardinal' ? 'Cardinal number' : 'Digit-by-digit reading'}</span>
            <p className="font-mono text-xs text-muted-foreground max-w-full break-all" aria-label="Localized numeral">{localized}</p>
            <p className="font-black text-2xl sm:text-3xl break-words max-w-full" style={{overflowWrap:'anywhere'}} lang={language} dir="auto">{result.word}</p>
            {result.pronunciation && <p className="text-sm text-muted-foreground break-all">{result.pronunciation}</p>}
            <p className="text-sm text-muted-foreground break-all">{result.translation}</p>
          </> : <p className="text-sm text-muted-foreground">{limit === null ? 'This language does not have a generated number engine yet.' : 'Enter a nonnegative whole number using Latin, Arabic, Devanagari, Thai or full-width digits — without grouping or decimal separators.'}</p>}
        </div>
        <div className="rounded-xl border p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="jump-size" className="font-bold text-xs">Explore by place value</label>
            <select id="jump-size" value={jump} onChange={e=>setJump(e.target.value)} className="min-w-0 text-xs rounded-lg border p-2 bg-background">
              {[1,10,100,1000,10000,100000,1000000].map(n=><option key={n} value={String(n)}>± {n.toLocaleString('en-US')}</option>)}
            </select>
          </div>
          <p className="text-xs text-muted-foreground">Jump between numbers to hear how the language builds larger values. Voice and Draw still advance by one.</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button disabled={value === null || value < BigInt(jump)} onClick={() => step(-1)} className="rounded-xl border px-1 py-3 text-xs sm:text-sm disabled:opacity-40 inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2"><Minus size={18}/> Previous</button>
          <button disabled={!result || voiceStatus === "unavailable" || voiceStatus === "unlisted"} onClick={() => result && void speakWord(result.word,language)} className="rounded-xl border px-1 py-3 text-xs sm:text-sm disabled:opacity-40 inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2"><Volume2 size={18}/> Listen</button>
          <button disabled={value === null} onClick={() => step(1)} className="rounded-xl border px-1 py-3 text-xs sm:text-sm disabled:opacity-40 inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">Next <Plus size={18}/></button>
        </div>
        <p className="text-xs text-muted-foreground">{limit === null ? 'No number generator for this language.' : <>Natural cardinal words through {limit.toLocaleString('en-US')}. Beyond that, each digit is read exactly — no rounding or looping. Speech playback depends on the installed voices.</>}</p>
        <div className="rounded-xl border border-border p-3 text-xs space-y-2">
          <p className="font-bold">Device readiness <span className="font-normal text-muted-foreground">· separate from language coverage</span></p>
          <p><span className="font-semibold">Listen:</span> {voiceStatus === 'available' ? 'Matching voice detected' : voiceStatus === 'unlisted' ? 'No matching installed voice' : voiceStatus === 'unavailable' ? 'Speech playback unavailable' : 'Voice list not confirmed'}</p>
          <p><span className="font-semibold">Voice:</span> {speechDetected ? 'Browser speech API and microphone access API detected; recognition and permissions unverified' : 'Browser speech not confirmed; typed fallback available'}</p>
          <p><span className="font-semibold">Draw:</span> {limit === null ? 'Not available for generated counting' : ['ja','ko','zh','ru','ar','hi','th'].includes(language) ? 'Script-specific recognition pack may need downloading' : 'Local Latin-script recognition; accented handwriting accuracy varies'}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button disabled={!result} onClick={() => launch('voice')} className="rounded-xl bg-primary text-primary-foreground font-black p-3 text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-2 disabled:opacity-40"><Mic size={18}/> Count by voice</button>
          <button disabled={!result} onClick={() => launch('draw')} className="rounded-xl border border-primary font-black p-3 text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-2 disabled:opacity-40"><Pencil size={18}/> Count by drawing</button>
        </div>
      </section>
      <Link href="/numbers/everyday" onClick={()=>{try{localStorage.setItem('lok-lingu-lang',language);}catch{}}} className="block rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:border-primary">
        <span className="block text-lg font-black">Everyday Numbers</span><span className="block text-sm text-muted-foreground">First to tenth, clock times and example currency amounts with conversion practice.</span>
      </Link>
      <Link href="/numbers/decimals" onClick={()=>{try{localStorage.setItem('lok-lingu-lang',language);}catch{}}} className="block rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:border-primary">
        <span className="block text-lg font-black">Decimal Lab</span><span className="block text-sm text-muted-foreground">Explore signed decimals and practice reading exact fractional digits.</span>
      </Link>
      <Link href="/numbers/listen" onClick={()=>{try{localStorage.setItem('lok-lingu-lang',language);}catch{}}} className="block rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:border-primary">
        <span className="block text-lg font-black">Number Dictation</span><span className="block text-sm text-muted-foreground">Listen, enter the exact digits and check yourself. Practice up to 100 digits in one challenge.</span>
      </Link>
      <section className="space-y-3">
        <h2 className="text-xl font-black">Language coverage</h2>
        <p className="text-xs text-muted-foreground">Cardinal ranges represent implemented scale rules, not a native-speaker certification. Endless digit reading is available where marked supported.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {languages.map(l => {
            const cap = cardinalLimit(l.code);
            const count = catalogLanguageTotal(l.code);
            return <button key={l.code} onClick={() => setLanguage(l.code)} aria-pressed={l.code === language} className={`rounded-xl p-3 text-left border ${l.code===language?'border-primary bg-primary/5':'border-border'}`}>
              <span className="flex justify-between items-center gap-2 font-bold">{l.name}<span className="text-xs text-primary">{cap === null ? 'Not supported' : '∞ digits'}</span></span>
              <span className="block mt-1 text-xs text-muted-foreground">Cardinals: {cap?.toLocaleString('en-US') ?? '—'} · {count} words</span>
            </button>;
          })}
        </div>
      </section>
    </main>
  );
}
