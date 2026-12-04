import { useMemo, useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Search, Star, Volume2, Plus, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { getVocabularyReadingHint, FALLBACK_WORDS, FALLBACK_LANGUAGES, type WordEntry } from '@/lib/offline-data';
import { getAllNotes, getWordNote, saveWordNote, getAllStudySets, createStudySet, addEntryToSet, type StudySet } from '@/lib/journal';
import { boxOf } from '@/lib/review';
import { buildVocabularySearchIndex, foldVocabularySearch, vocabularySearchRank, matchesLibraryProgress, type LibraryProgressFilter } from '@/lib/vocabulary-search';
import { speakWord } from '@/lib/speech-utils';

interface LibraryEntry extends WordEntry {
  lang: string;
  category: string;
  readingHint?: string;
  searchIndex: string[];
}

/** Every word in every language/category, flattened once. */
function buildIndex(): LibraryEntry[] {
  const all: LibraryEntry[] = [];
  for (const [lang, categories] of Object.entries(FALLBACK_WORDS)) {
    for (const [category, words] of Object.entries(categories)) {
      for (const w of words) {
        const readingHint=getVocabularyReadingHint(lang,w.word);
        all.push({...w,lang,category,readingHint,searchIndex:buildVocabularySearchIndex({...w,readingHint})});
      }
    }
  }
  return all;
}
const LIBRARY_INDEX = buildIndex();

function langName(code: string): string {
  return FALLBACK_LANGUAGES.find((l) => l.code === code)?.name ?? code;
}

const MASTERY_STYLE: Record<number, string> = {
  [-1]: 'border-border',
  0: 'border-destructive/50 bg-destructive/5',
  1: 'border-destructive/30',
  2: 'border-border',
  3: 'border-primary/30',
  4: 'border-primary/60 bg-primary/5',
};

export default function LibraryPage() {
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 60;
  const [lang, setLang] = useState<string>('all');
  const [category, setCategory] = useState<string>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [addOpen, setAddOpen] = useState(false);
  const [sets, setSets] = useState<StudySet[]>(() => getAllStudySets());
  const [newSetName, setNewSetName] = useState('');
  const [noteRevision, refreshNotes] = useState(0);
  const [progress, setProgress] = useState<LibraryProgressFilter>('all');
  // Parse saved notes only once per change, not once per matching word.
  const notes = useMemo(() => new Map(getAllNotes().filter(n=>n && typeof n.lang==='string' && typeof n.word==='string').map(n=>[JSON.stringify([n.lang,n.word]),n])), [noteRevision]);

  const categories = useMemo(() => {
    const c = new Set<string>();
    for (const e of LIBRARY_INDEX) if (lang === 'all' || e.lang === lang) c.add(e.category);
    return [...c].sort();
  }, [lang]);

  /**
   * Cross-language search: a word matches if the query hits its own spelling
   * OR its English `translation` — that's the pivot that makes typing "red"
   * with the Spanish filter on find "rojo". No language filter searches
   * translations and spellings across all 17 at once.
   */
  const matches = useMemo(() => {
    const q = foldVocabularySearch(query);
    const ranked: {entry:LibraryEntry; rank:number}[] = [];
    for (const e of LIBRARY_INDEX) {
      if (lang !== 'all' && e.lang !== lang) continue;
      if (category !== 'all' && e.category !== category) continue;
      if (progress !== 'all' && !matchesLibraryProgress(notes.get(JSON.stringify([e.lang,e.word])),progress)) continue;
      const rank=vocabularySearchRank(e.searchIndex,q);
      if (Number.isFinite(rank)) ranked.push({entry:e,rank});
    }
    if (q) ranked.sort((a,b)=>a.rank-b.rank);
    return ranked.map(r=>r.entry);
  }, [query, lang, category, progress, notes]);

  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const currentPage = Math.min(page,pageCount-1);
  const results = matches.slice(currentPage * PAGE_SIZE, (currentPage+1) * PAGE_SIZE);
  const clearFilters=()=>{setQuery('');setLang('all');setCategory('all');setProgress('all');setPage(0);};
  const key = (e: LibraryEntry) => `${e.lang}:${e.category}:${e.index}`;

  const toggleStar = (e: LibraryEntry) => {
    const note = getWordNote(e.lang, e.word) ?? {
      lang: e.lang, word: e.word, firstSeen: Date.now(), notes: '',
      starred: false, attempts: 0, correctCount: 0,
    };
    saveWordNote({ ...note, starred: !note.starred });
    refreshNotes((n) => n + 1);
    if(progress==='starred') setPage(0);
  };

  const toggleSelect = (e: LibraryEntry) => {
    const k = key(e);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const selectedEntries = useMemo(() => LIBRARY_INDEX.filter((e) => selected.has(key(e))), [selected]);
  // Selection only makes sense within one language — a LokSet is single-
  // language (see COMPANIONS.md-style scope note in the plan), so mixing
  // is disabled with a reason rather than silently dropped.
  const selectedLangs = new Set(selectedEntries.map((e) => e.lang));
  const selectionMixed = selectedLangs.size > 1;

  const addSelectedTo = (setId: string) => {
    for (const e of selectedEntries) {
      addEntryToSet(setId, { word: e.word, translation: e.translation, pronunciation: e.pronunciation, category: e.category });
    }
    setSelected(new Set());
    setAddOpen(false);
    setSets(getAllStudySets());
  };

  const createAndAdd = () => {
    if (!newSetName.trim() || selectedEntries.length === 0) return;
    const created = createStudySet(newSetName.trim(), selectedEntries[0].lang);
    addSelectedTo(created.id);
    setNewSetName('');
  };

  return (
    <div className="space-y-5 p-5 pb-32 pt-10">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black uppercase tracking-tighter">LokLibrary</h1>
          <p className="text-sm text-muted-foreground">
            Every word, every language — {LIBRARY_INDEX.length.toLocaleString()} entries
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setLocation('/')}>
          <ArrowLeft className="mr-1 h-4 w-4" /> Home
        </Button>
      </div>

      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            placeholder={lang === 'all' ? 'Search words, meanings or pronunciation' : `Search ${langName(lang)} words or pronunciation`}
            className="pl-9" aria-label="Search vocabulary" dir="auto"
          />
        </div>
        <div className="flex gap-2">
          <Select value={lang} onValueChange={(v) => { setLang(v); setCategory('all'); setPage(0); }}>
            <SelectTrigger aria-label="Filter by language" className="flex-1 min-w-0"><SelectValue placeholder="Language" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All languages</SelectItem>
              {FALLBACK_LANGUAGES.map((l) => (
                <SelectItem key={l.code} value={l.code}>{l.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={category} onValueChange={v => { setCategory(v); setPage(0); }}>
            <SelectTrigger aria-label="Filter by category" className="flex-1 min-w-0"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by study progress">
          {([['all','All words'],['starred','Starred'],['new','Not studied'],['practiced','Practiced']] as const).map(([value,label])=>
            <Button key={value} size="sm" variant={progress===value?'default':'outline'} aria-pressed={progress===value} onClick={()=>{setProgress(value);setPage(0);}}>{label}</Button>)}
          {(query||lang!=='all'||category!=='all'||progress!=='all')&&<Button size="sm" variant="ghost" onClick={clearFilters}>Reset filters</Button>}
        </div>
        <p className="text-xs text-muted-foreground">Exact matches appear first. Search also finds reading guides and English meanings. Vocabulary is an editorial draft; native-language review is pending.</p>
      </div>

      {selected.size > 0 && (
        <div className="sticky top-2 z-20 flex items-center justify-between rounded-xl border border-primary/40 bg-card/95 p-3 shadow-lg backdrop-blur">
          <span className="text-sm font-bold">{selected.size} selected{selectionMixed ? ' · mixed languages' : ''}</span>
          <div className="flex items-center gap-2">
            {selectionMixed && (
              <span className="text-[10px] text-muted-foreground">A LokSet is one language at a time</span>
            )}
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear</Button>
            <Button size="sm" disabled={selectionMixed} onClick={() => setAddOpen(true)}>
              <Plus className="mr-1 h-3.5 w-3.5" /> Add to LokSet
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span role="status">{matches.length.toLocaleString()} matches · Page {currentPage+1} of {pageCount}</span>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={currentPage===0} onClick={() => setPage(currentPage-1)}>Previous</Button>
          <Button size="sm" variant="outline" disabled={currentPage+1>=pageCount} onClick={() => setPage(currentPage+1)}>Next</Button>
        </div>
      </div>
      <div className="space-y-2">
        {results.map((e) => {
          const note = notes.get(JSON.stringify([e.lang,e.word])) ?? null;
          const box = boxOf(note);
          const k = key(e);
          const isSelected = selected.has(k);
          return (
            <div
              key={k}
              className={`rounded-xl border p-3 transition-colors ${MASTERY_STYLE[box] ?? MASTERY_STYLE[-1]} ${isSelected ? 'ring-2 ring-primary' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleSelect(e)}
                  aria-pressed={isSelected}
                  className="flex flex-1 min-w-0 items-start gap-2 text-left"
                >
                  <span className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-border'}`}>
                    {isSelected && <Check className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span lang={e.lang} dir="auto" className="text-lg font-black break-words [overflow-wrap:anywhere]">{e.word}</span>
                      <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">{e.lang}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{e.translation}</p>
                    {(e.pronunciation || e.readingHint) && (
                      <p className="font-mono text-xs text-muted-foreground/80">{e.pronunciation ? `/${e.pronunciation}/` : `Reading guide: ${e.readingHint}`}</p>
                    )}
                    <p className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground/60">
                      {e.category}
                      {note && note.attempts > 0
                        ? ` · seen ${note.attempts}× · right ${note.correctCount}×`
                        : ' · not yet studied'}
                    </p>
                  </div>
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => speakWord(e.word, e.lang, {})}
                    className="rounded-full p-1.5 text-muted-foreground hover:text-foreground"
                    aria-label={`Pronounce ${e.word}`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStar(e)}
                    className="rounded-full p-1.5"
                    aria-label={note?.starred ? 'Unstar '+e.word : 'Star '+e.word}
                    aria-pressed={Boolean(note?.starred)}
                  >
                    <Star className={`h-4 w-4 ${note?.starred ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {results.length === 0 && (
          <div className="py-10 text-center text-sm text-muted-foreground"><p>No words match — try a different search or filter.</p><Button className="mt-3" variant="outline" onClick={clearFilters}>Show all words</Button></div>
        )}
        {pageCount > 1 && <div className="flex justify-between gap-2 pt-2">
          <Button variant="outline" disabled={currentPage===0} onClick={() => setPage(currentPage-1)}>Previous page</Button>
          <Button variant="outline" disabled={currentPage+1>=pageCount} onClick={() => setPage(currentPage+1)}>Next page</Button>
        </div>}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add {selectedEntries.length} word{selectedEntries.length === 1 ? '' : 's'} to a LokSet</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {sets.filter((s) => s.lang === selectedEntries[0]?.lang).length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Existing LokSets</p>
                {sets.filter((s) => s.lang === selectedEntries[0]?.lang).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => addSelectedTo(s.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-border p-2.5 text-left hover:border-primary"
                  >
                    <span className="text-sm font-bold">{s.name}</span>
                    <span className="text-xs text-muted-foreground">{s.entries?.length ?? s.words.length} words</span>
                  </button>
                ))}
              </div>
            )}
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Or create a new one</p>
              <div className="flex gap-2">
                <Input value={newSetName} onChange={(e) => setNewSetName(e.target.value)} placeholder="LokSet name" />
                <Button onClick={createAndAdd} disabled={!newSetName.trim()}>Create</Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
