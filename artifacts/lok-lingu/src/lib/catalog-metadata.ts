import { CATALOG_COUNTS } from '../data/catalog-index.ts';

export interface LanguageData {
  code: string;
  name: string;
  categories: string[];
}

export const FALLBACK_LANGUAGES: LanguageData[] = [
  { code: 'es', name: 'Spanish', categories: Object.keys(CATALOG_COUNTS.es ?? {}) },
  { code: 'fr', name: 'French', categories: Object.keys(CATALOG_COUNTS.fr ?? {}) },
  { code: 'it', name: 'Italian', categories: Object.keys(CATALOG_COUNTS.it ?? {}) },
  { code: 'de', name: 'German', categories: Object.keys(CATALOG_COUNTS.de ?? {}) },
  { code: 'ja', name: 'Japanese', categories: Object.keys(CATALOG_COUNTS.ja ?? {}) },
  { code: 'ko', name: 'Korean', categories: Object.keys(CATALOG_COUNTS.ko ?? {}) },
  { code: 'pt', name: 'Portuguese', categories: Object.keys(CATALOG_COUNTS.pt ?? {}) },
  { code: 'zh', name: 'Chinese', categories: Object.keys(CATALOG_COUNTS.zh ?? {}) },
  { code: 'ru', name: 'Russian', categories: Object.keys(CATALOG_COUNTS.ru ?? {}) },
  { code: 'ar', name: 'Arabic', categories: Object.keys(CATALOG_COUNTS.ar ?? {}) },
  { code: 'hi', name: 'Hindi', categories: Object.keys(CATALOG_COUNTS.hi ?? {}) },
  { code: 'nl', name: 'Dutch', categories: Object.keys(CATALOG_COUNTS.nl ?? {}) },
  { code: 'pl', name: 'Polish', categories: Object.keys(CATALOG_COUNTS.pl ?? {}) },
  { code: 'sv', name: 'Swedish', categories: Object.keys(CATALOG_COUNTS.sv ?? {}) },
  { code: 'tr', name: 'Turkish', categories: Object.keys(CATALOG_COUNTS.tr ?? {}) },
  { code: 'th', name: 'Thai', categories: Object.keys(CATALOG_COUNTS.th ?? {}) },
  { code: 'vi', name: 'Vietnamese', categories: Object.keys(CATALOG_COUNTS.vi ?? {}) },
];

export function normalizeLanguagesData(value: unknown): LanguageData[] {
  const source = Array.isArray(value) ? value : value && typeof value === 'object' ?
    (value as { languages?: unknown }).languages : undefined;
  const merged = new Map(FALLBACK_LANGUAGES.map(l => [l.code, {...l, categories: [...l.categories]}]));
  if (Array.isArray(source)) for (const item of source) {
    if (!item || typeof item.code !== 'string' || typeof item.name !== 'string') continue;
    const local = merged.get(item.code);
    const remoteCategories = Array.isArray(item.categories) ? item.categories.filter((c: unknown): c is string => typeof c === 'string') : [];
    merged.set(item.code, {code:item.code,name:local?.name ?? item.name,categories:[...new Set([...(local?.categories ?? []),...remoteCategories])]});
  }
  return [...merged.values()];
}


export function catalogWordCount(language:string,category:string):number {
  const categories=Object.hasOwn(CATALOG_COUNTS,language)?CATALOG_COUNTS[language]:undefined;
  return categories && Object.hasOwn(categories,category)?categories[category]:0;
}
export function catalogLanguageTotal(language:string):number {
  return Object.hasOwn(CATALOG_COUNTS,language)?Object.values(CATALOG_COUNTS[language]).reduce((sum,count)=>sum+count,0):0;
}

export function catalogTotal():number {
  return Object.keys(CATALOG_COUNTS).reduce((sum,lang)=>sum+catalogLanguageTotal(lang),0);
}
