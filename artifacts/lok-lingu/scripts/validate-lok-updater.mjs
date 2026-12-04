import { readFileSync } from 'node:fs';
import { parseUpdateFeed } from '../src/lib/lok-updater.ts';
const path = process.argv[2] ?? new URL('../public/lok-updater.json', import.meta.url);
const appId = process.argv[3] ?? 'loklingu';
const feed = parseUpdateFeed(JSON.parse(readFileSync(path,'utf8')),appId);
if (!feed) { console.error('Invalid Lok Updater feed'); process.exit(1); }
console.log(`Lok Updater: ${feed.appId}, revision ${feed.revision}, ${feed.releases.length} releases validated`);
