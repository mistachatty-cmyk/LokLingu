// Machine-readable review queue for native-language reviewers. No user data.
// JSON Lines retains exact script, punctuation and stable category/index identity.
// Usage: node scripts/export-vocabulary-review.mjs es > review-es.jsonl
import { FALLBACK_WORDS, getVocabularyReadingHint } from '../src/lib/offline-data.ts';
import { VOCAB_LANGS } from '../src/data/vocabulary-pack.ts';
const language = process.argv[2];
if (process.argv.length !== 3 || !VOCAB_LANGS.includes(language)) {
  console.error('Choose one language: ' + VOCAB_LANGS.join(', '));
  process.exit(1);
}
for (const [category, entries] of Object.entries(FALLBACK_WORDS[language])) {
  for (const entry of entries) {
    console.log(JSON.stringify({
      id: [language, category, entry.index].join(':'),
      language, category, index: entry.index, word: entry.word,
      englishMeaning: entry.translation,
      pronunciation: entry.pronunciation ?? null,
      readingGuide: getVocabularyReadingHint(language, entry.word) ?? null,
      reviewStatus: 'pending',
      reviewer: null,
      proposedWord: null,
      proposedEnglishMeaning: null,
      notes: null,
    }));
  }
}
