/** Search folding is deliberately independent of answer validation. Latin
 * accent variants can find a word, but actual practice still requires its
 * correct written form. Never remove combining marks from other scripts. */
export function foldVocabularySearch(value: string): string {
  return value.normalize('NFD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFC')
    .toLocaleLowerCase('en')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
export function buildVocabularySearchIndex(entry:{word:string;translation:string;pronunciation?:string;readingHint?:string}):string[]{
  return [entry.word,entry.translation,entry.pronunciation??'',entry.readingHint??''].map(foldVocabularySearch);
}
export function vocabularySearchMatches(entry: {word:string;translation:string;pronunciation?:string;readingHint?:string}, query: string): boolean {
  const q=foldVocabularySearch(query);
  return !q||buildVocabularySearchIndex(entry).some(value=>value.includes(q));
}

/** Exact words/meanings first, then beginnings, then embedded matches.
 * The original catalog order breaks ties, preserving familiar browsing order.
 */
export function vocabularySearchRank(index: readonly string[], foldedQuery: string): number {
  if (!foldedQuery) return 0;
  let rank = Infinity;
  for (const field of index) {
    if (field === foldedQuery) return 0;
    if (field.startsWith(foldedQuery)) rank = Math.min(rank, 1);
    else if (field.includes(foldedQuery)) rank = Math.min(rank, 2);
  }
  return rank;
}

export type LibraryProgressFilter = 'all' | 'starred' | 'new' | 'practiced';
export function matchesLibraryProgress(note: {starred?: boolean; attempts?: number} | null | undefined, filter: LibraryProgressFilter): boolean {
  switch (filter) {
    case 'starred': return note?.starred === true;
    case 'new': return !(Number(note?.attempts) > 0);
    case 'practiced': return Number(note?.attempts) > 0;
    default: return true;
  }
}
