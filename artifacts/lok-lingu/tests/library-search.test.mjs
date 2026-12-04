import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVocabularySearchIndex, foldVocabularySearch, vocabularySearchRank, matchesLibraryProgress } from '../src/lib/vocabulary-search.ts';

test('library ranks exact matches before prefixes and substrings, across native and English fields',()=>{
 const q=foldVocabularySearch(' ÉCLAIR ');
 const entries=[{word:'chocolate éclair',translation:'pastry'},{word:'éclaircie',translation:'clearing'},{word:'éclair',translation:'lightning'},{word:'雷',translation:'éclair'},{word:'cat',translation:'cat'}];
 const ranks=entries.map(e=>vocabularySearchRank(buildVocabularySearchIndex(e),q));
 assert.deepEqual(ranks,[2,1,0,0,Infinity]);
 assert.equal(vocabularySearchRank(['shān','mountain'].map(foldVocabularySearch),'shan'),0);
 assert.equal(vocabularySearchRank(['किताब'],'कताब'),Infinity);
 assert.equal(vocabularySearchRank(['word'],''),0);
});
test('library filters favorites independently of attempted study',()=>{
 const starred={starred:true,attempts:0};
 assert.equal(matchesLibraryProgress(starred,'starred'),true);
 assert.equal(matchesLibraryProgress(starred,'new'),true);
 assert.equal(matchesLibraryProgress(starred,'practiced'),false);
 assert.equal(matchesLibraryProgress({attempts:1},'practiced'),true);
 assert.equal(matchesLibraryProgress(null,'new'),true);
 assert.equal(matchesLibraryProgress(null,'starred'),false);
 assert.equal(matchesLibraryProgress(null,'all'),true);
});
