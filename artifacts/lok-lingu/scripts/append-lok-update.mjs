import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { parseUpdateFeed } from '../src/lib/lok-updater.ts';
const path = new URL('../public/lok-updater.json',import.meta.url);
const file = process.argv[2];
if (!file) { console.error('Usage: node scripts/append-lok-update.mjs <candidate-release.json>'); process.exit(1); }
const current = parseUpdateFeed(JSON.parse(readFileSync(path,'utf8')),'loklingu');
if (!current) throw new Error('Existing manifest invalid');
const draft = JSON.parse(readFileSync(file,'utf8'));
if (draft?.status !== 'candidate') throw new Error('Only candidates may be appended; publishing requires the approved release process');
const next = parseUpdateFeed({...current,revision:current.revision+1,buildId:draft.id,releases:[draft,...current.releases]},'loklingu');
if (!next) throw new Error('Invalid or duplicate release');
const temp = new URL('../public/.lok-updater.tmp',import.meta.url);
writeFileSync(temp,JSON.stringify(next,null,2)+'\n',{flag:'wx'});
renameSync(temp,path);
console.log('Candidate appended locally; no release or deployment was triggered.');
