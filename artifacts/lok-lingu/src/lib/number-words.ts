/* ------------------------------------------------------------------
   LokLingu — infinite number generation

   The numbers category is not a word list, it is a sequence. A learner
   should be able to keep counting until they get bored, in any supported
   language, so we generate the spoken form of an arbitrary integer
   instead of reading from a fixed table.

   Cardinal forms are grouped by each language’s naming convention. Beyond
   the supported cardinal scale, exact digit-by-digit reading continues.
------------------------------------------------------------------ */

export interface GeneratedNumber {
  word: string;
  translation: string;
  /** Latin-script hint used both for display and as a recognition alternate. */
  pronunciation?: string;
  reading: 'cardinal' | 'digits';
  decimal: string;
}

/* ── English (also used for the translation column) ─────────────── */

const EN_UNITS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const EN_TENS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];

function enBelow100(n: number): string {
  if (n < 20) return EN_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${EN_TENS[t]}-${EN_UNITS[u]}` : EN_TENS[t];
}

function enBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return enBelow100(r);
  const head = `${EN_UNITS[h]} hundred`;
  return r ? `${head} ${enBelow100(r)}` : head;
}

export function enNumber(n: number): string {
  return generateNumber(n, 'en')?.word ?? '';
}

/* ── Romance ────────────────────────────────────────────────────── */

const ES_UNITS = [
  '',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve',
];
const ES_TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const ES_HUNDREDS = [
  '',
  'ciento',
  'doscientos',
  'trescientos',
  'cuatrocientos',
  'quinientos',
  'seiscientos',
  'setecientos',
  'ochocientos',
  'novecientos',
];

function esBelow100(n: number): string {
  if (n === 0) return 'cero';
  if (n < 30) return ES_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${ES_TENS[t]} y ${ES_UNITS[u]}` : ES_TENS[t];
}

function esBelow1000(n: number): string {
  if (n === 100) return 'cien';
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return esBelow100(r);
  return r ? `${ES_HUNDREDS[h]} ${esBelow100(r)}` : ES_HUNDREDS[h];
}

function esNumber(n: number): string {
  if (n === 0) return 'cero';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return esBelow1000(rest);
  const head = mil === 1 ? 'mil' : `${esBelow1000(mil).replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un')} mil`;
  return rest ? `${head} ${esBelow1000(rest)}` : head;
}

const FR_UNITS = [
  '',
  'un',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
  'treize',
  'quatorze',
  'quinze',
  'seize',
  'dix-sept',
  'dix-huit',
  'dix-neuf',
];
const FR_TENS: Record<number, string> = {
  2: 'vingt',
  3: 'trente',
  4: 'quarante',
  5: 'cinquante',
  6: 'soixante',
};

function frBelow100(n: number): string {
  if (n === 0) return 'zéro';
  if (n < 20) return FR_UNITS[n];
  if (n < 70) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    if (u === 0) return FR_TENS[t];
    if (u === 1) return `${FR_TENS[t]} et un`;
    return `${FR_TENS[t]}-${FR_UNITS[u]}`;
  }
  if (n < 80) {
    const u = n - 60;
    if (u === 11) return 'soixante et onze';
    return `soixante-${FR_UNITS[u]}`;
  }
  const u = n - 80;
  if (u === 0) return 'quatre-vingts';
  return `quatre-vingt-${FR_UNITS[u]}`;
}

function frBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return frBelow100(r);
  const head = h === 1 ? 'cent' : `${FR_UNITS[h]} cent${r === 0 ? 's' : ''}`;
  return r ? `${head} ${frBelow100(r)}` : head;
}

function frNumber(n: number): string {
  if (n === 0) return 'zéro';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return frBelow1000(rest);
  const head = mil === 1 ? 'mille' : `${frBelow1000(mil).replace(/cents$/, 'cent').replace(/vingts$/, 'vingt')} mille`;
  return rest ? `${head} ${frBelow1000(rest)}` : head;
}

const IT_UNITS = [
  '',
  'uno',
  'due',
  'tre',
  'quattro',
  'cinque',
  'sei',
  'sette',
  'otto',
  'nove',
  'dieci',
  'undici',
  'dodici',
  'tredici',
  'quattordici',
  'quindici',
  'sedici',
  'diciassette',
  'diciotto',
  'diciannove',
];
const IT_TENS = [
  '',
  '',
  'venti',
  'trenta',
  'quaranta',
  'cinquanta',
  'sessanta',
  'settanta',
  'ottanta',
  'novanta',
];

function itBelow100(n: number): string {
  if (n === 0) return 'zero';
  if (n < 20) return IT_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  if (!u) return IT_TENS[t];
  // Elision before vowel-initial uno/otto: ventuno, ventotto.
  const tens = u === 1 || u === 8 ? IT_TENS[t].slice(0, -1) : IT_TENS[t];
  // tre takes an accent when final: ventitré.
  const unit = u === 3 ? 'tré' : IT_UNITS[u];
  return `${tens}${unit}`;
}

function itBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return itBelow100(r);
  const head = h === 1 ? 'cento' : `${IT_UNITS[h]}cento`;
  return r ? `${r >= 80 && r < 90 ? head.slice(0,-1) : head}${itBelow100(r)}` : head;
}

function itNumber(n: number): string {
  if (n === 0) return 'zero';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return itBelow1000(rest);
  const head = mil === 1 ? 'mille' : `${itBelow1000(mil)}mila`;
  return rest ? `${head}${itBelow1000(rest)}` : head;
}

const PT_UNITS = [
  '',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
  'dez',
  'onze',
  'doze',
  'treze',
  'catorze',
  'quinze',
  'dezesseis',
  'dezessete',
  'dezoito',
  'dezenove',
];
const PT_TENS = [
  '',
  '',
  'vinte',
  'trinta',
  'quarenta',
  'cinquenta',
  'sessenta',
  'setenta',
  'oitenta',
  'noventa',
];
const PT_HUNDREDS = [
  '',
  'cento',
  'duzentos',
  'trezentos',
  'quatrocentos',
  'quinhentos',
  'seiscentos',
  'setecentos',
  'oitocentos',
  'novecentos',
];

function ptBelow100(n: number): string {
  if (n === 0) return 'zero';
  if (n < 20) return PT_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${PT_TENS[t]} e ${PT_UNITS[u]}` : PT_TENS[t];
}

function ptBelow1000(n: number): string {
  if (n === 100) return 'cem';
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return ptBelow100(r);
  return r ? `${PT_HUNDREDS[h]} e ${ptBelow100(r)}` : PT_HUNDREDS[h];
}

function ptNumber(n: number): string {
  if (n === 0) return 'zero';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return ptBelow1000(rest);
  const head = mil === 1 ? 'mil' : `${ptBelow1000(mil)} mil`;
  return rest ? `${head}${rest < 100 || rest % 100 === 0 ? ' e ' : ' '}${ptBelow1000(rest)}` : head;
}

/* ── Germanic ───────────────────────────────────────────────────── */

const DE_UNITS = [
  '',
  'eins',
  'zwei',
  'drei',
  'vier',
  'fünf',
  'sechs',
  'sieben',
  'acht',
  'neun',
  'zehn',
  'elf',
  'zwölf',
  'dreizehn',
  'vierzehn',
  'fünfzehn',
  'sechzehn',
  'siebzehn',
  'achtzehn',
  'neunzehn',
];
const DE_TENS = [
  '',
  '',
  'zwanzig',
  'dreißig',
  'vierzig',
  'fünfzig',
  'sechzig',
  'siebzig',
  'achtzig',
  'neunzig',
];

function deBelow100(n: number): string {
  if (n === 0) return 'null';
  if (n < 20) return DE_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  if (!u) return DE_TENS[t];
  // "einundzwanzig" — ein, not eins, when compounded.
  const unit = u === 1 ? 'ein' : DE_UNITS[u];
  return `${unit}und${DE_TENS[t]}`;
}

function deBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return deBelow100(r);
  const head = h === 1 ? 'einhundert' : `${DE_UNITS[h]}hundert`;
  return r ? `${head}${deBelow100(r)}` : head;
}

function deNumber(n: number): string {
  if (n === 0) return 'null';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return deBelow1000(rest);
  const head = mil === 1 ? 'eintausend' : `${deBelow1000(mil).replace(/eins$/, 'ein')}tausend`;
  return rest ? `${head}${deBelow1000(rest)}` : head;
}

const NL_UNITS = [
  '',
  'een',
  'twee',
  'drie',
  'vier',
  'vijf',
  'zes',
  'zeven',
  'acht',
  'negen',
  'tien',
  'elf',
  'twaalf',
  'dertien',
  'veertien',
  'vijftien',
  'zestien',
  'zeventien',
  'achttien',
  'negentien',
];
const NL_TENS = [
  '',
  '',
  'twintig',
  'dertig',
  'veertig',
  'vijftig',
  'zestig',
  'zeventig',
  'tachtig',
  'negentig',
];

function nlBelow100(n: number): string {
  if (n === 0) return 'nul';
  if (n < 20) return NL_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  if (!u) return NL_TENS[t];
  // Dutch inserts an "-en-" and adds a trema after a vowel: tweeëntwintig.
  const unit = NL_UNITS[u];
  const joiner = /[aeiou]$/.test(unit) ? 'ën' : 'en';
  return `${unit}${joiner}${NL_TENS[t]}`;
}

function nlBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return nlBelow100(r);
  const head = h === 1 ? 'honderd' : `${NL_UNITS[h]}honderd`;
  return r ? `${head}${nlBelow100(r)}` : head;
}

function nlNumber(n: number): string {
  if (n === 0) return 'nul';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return nlBelow1000(rest);
  const head = mil === 1 ? 'duizend' : `${nlBelow1000(mil)}duizend`;
  return rest ? `${head} ${nlBelow1000(rest)}` : head;
}

const SV_UNITS = [
  '',
  'ett',
  'två',
  'tre',
  'fyra',
  'fem',
  'sex',
  'sju',
  'åtta',
  'nio',
  'tio',
  'elva',
  'tolv',
  'tretton',
  'fjorton',
  'femton',
  'sexton',
  'sjutton',
  'arton',
  'nitton',
];
const SV_TENS = [
  '',
  '',
  'tjugo',
  'trettio',
  'fyrtio',
  'femtio',
  'sextio',
  'sjuttio',
  'åttio',
  'nittio',
];

function svBelow100(n: number): string {
  if (n === 0) return 'noll';
  if (n < 20) return SV_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${SV_TENS[t]}${SV_UNITS[u]}` : SV_TENS[t];
}

function svBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return svBelow100(r);
  const head = h === 1 ? 'etthundra' : `${SV_UNITS[h]}hundra`;
  return r ? `${head}${svBelow100(r)}` : head;
}

function svNumber(n: number): string {
  if (n === 0) return 'noll';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return svBelow1000(rest);
  const head = mil === 1 ? 'ettusen' : `${svBelow1000(mil)}tusen`;
  return rest ? `${head}${svBelow1000(rest)}` : head;
}

/* ── Slavic ─────────────────────────────────────────────────────── */

const RU_UNITS = [
  '',
  'один',
  'два',
  'три',
  'четыре',
  'пять',
  'шесть',
  'семь',
  'восемь',
  'девять',
  'десять',
  'одиннадцать',
  'двенадцать',
  'тринадцать',
  'четырнадцать',
  'пятнадцать',
  'шестнадцать',
  'семнадцать',
  'восемнадцать',
  'девятнадцать',
];
const RU_TENS = [
  '',
  '',
  'двадцать',
  'тридцать',
  'сорок',
  'пятьдесят',
  'шестьдесят',
  'семьдесят',
  'восемьдесят',
  'девяносто',
];
const RU_HUNDREDS = [
  '',
  'сто',
  'двести',
  'триста',
  'четыреста',
  'пятьсот',
  'шестьсот',
  'семьсот',
  'восемьсот',
  'девятьсот',
];

function ruBelow100(n: number): string {
  if (n === 0) return 'ноль';
  if (n < 20) return RU_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${RU_TENS[t]} ${RU_UNITS[u]}` : RU_TENS[t];
}

function ruBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return ruBelow100(r);
  return r ? `${RU_HUNDREDS[h]} ${ruBelow100(r)}` : RU_HUNDREDS[h];
}

function ruNumber(n: number): string {
  if (n === 0) return 'ноль';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return ruBelow1000(rest);
  // тысяча is feminine and takes a count-dependent form.
  const lastTwo = mil % 100;
  const last = mil % 10;
  let label: string;
  if (lastTwo >= 11 && lastTwo <= 14) label = 'тысяч';
  else if (last === 1) label = 'тысяча';
  else if (last >= 2 && last <= 4) label = 'тысячи';
  else label = 'тысяч';
  // одна/две тысячи, not один/два.
  let count = ruBelow1000(mil);
  if (last === 1 && lastTwo !== 11) count = count.replace(/один$/, 'одна');
  if (last === 2 && lastTwo !== 12) count = count.replace(/два$/, 'две');
  const head = mil === 1 ? 'тысяча' : `${count} ${label}`;
  return rest ? `${head} ${ruBelow1000(rest)}` : head;
}

const PL_UNITS = [
  '',
  'jeden',
  'dwa',
  'trzy',
  'cztery',
  'pięć',
  'sześć',
  'siedem',
  'osiem',
  'dziewięć',
  'dziesięć',
  'jedenaście',
  'dwanaście',
  'trzynaście',
  'czternaście',
  'piętnaście',
  'szesnaście',
  'siedemnaście',
  'osiemnaście',
  'dziewiętnaście',
];
const PL_TENS = [
  '',
  '',
  'dwadzieścia',
  'trzydzieści',
  'czterdzieści',
  'pięćdziesiąt',
  'sześćdziesiąt',
  'siedemdziesiąt',
  'osiemdziesiąt',
  'dziewięćdziesiąt',
];
const PL_HUNDREDS = [
  '',
  'sto',
  'dwieście',
  'trzysta',
  'czterysta',
  'pięćset',
  'sześćset',
  'siedemset',
  'osiemset',
  'dziewięćset',
];

function plBelow100(n: number): string {
  if (n === 0) return 'zero';
  if (n < 20) return PL_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u ? `${PL_TENS[t]} ${PL_UNITS[u]}` : PL_TENS[t];
}

function plBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return plBelow100(r);
  return r ? `${PL_HUNDREDS[h]} ${plBelow100(r)}` : PL_HUNDREDS[h];
}

function plNumber(n: number): string {
  if (n === 0) return 'zero';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return plBelow1000(rest);
  const lastTwo = mil % 100;
  const last = mil % 10;
  let label: string;
  if (mil === 1) label = 'tysiąc';
  else if (lastTwo >= 12 && lastTwo <= 14) label = 'tysięcy';
  else if (last >= 2 && last <= 4) label = 'tysiące';
  else label = 'tysięcy';
  const head = mil === 1 ? 'tysiąc' : `${plBelow1000(mil)} ${label}`;
  return rest ? `${head} ${plBelow1000(rest)}` : head;
}

/* ── Turkish (fully regular) ────────────────────────────────────── */

const TR_UNITS = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TR_TENS = [
  '',
  'on',
  'yirmi',
  'otuz',
  'kırk',
  'elli',
  'altmış',
  'yetmiş',
  'seksen',
  'doksan',
];

function trBelow100(n: number): string {
  if (n === 0) return 'sıfır';
  const t = Math.floor(n / 10);
  const u = n % 10;
  const parts = [t ? TR_TENS[t] : '', u ? TR_UNITS[u] : ''].filter(Boolean);
  return parts.join(' ');
}

function trBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return trBelow100(r);
  const head = h === 1 ? 'yüz' : `${TR_UNITS[h]} yüz`;
  return r ? `${head} ${trBelow100(r)}` : head;
}

function trNumber(n: number): string {
  if (n === 0) return 'sıfır';
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return trBelow1000(rest);
  const head = mil === 1 ? 'bin' : `${trBelow1000(mil)} bin`;
  return rest ? `${head} ${trBelow1000(rest)}` : head;
}

/* ── East Asian: myriad-grouped (10^4) ──────────────────────────── */

interface CjkSpec {
  digits: string[];
  ten: string;
  hundred: string;
  thousand: string;
  myriad: string;
  zero: string;
  /** Chinese/Japanese say 十 not 一十 for 10-19. */
  dropLeadingOne: boolean;
  /**
   * Scales that drop a leading "one" entirely: Japanese 百/千 (not 一百),
   * Korean 백/천/만. Chinese keeps 一百 and 一千, so its list is empty.
   */
  dropOneBefore: ('hundred' | 'thousand' | 'myriad')[];
  sep: string;
}

function cjkScale(digit: number, scale: 'hundred' | 'thousand' | 'myriad', s: CjkSpec): string {
  const label = s[scale];
  if (digit === 1 && s.dropOneBefore.includes(scale)) return label;
  return `${s.digits[digit]}${label}`;
}

function cjkBelow10000(n: number, s: CjkSpec): string {
  if (n === 0) return '';
  const out: string[] = [];
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  if (th) out.push(cjkScale(th, 'thousand', s));
  if (h) out.push(cjkScale(h, 'hundred', s));
  if (t) out.push(t === 1 && s.dropLeadingOne ? s.ten : `${s.digits[t]}${s.ten}`);
  if (u) out.push(s.digits[u]);
  return out.join(s.sep);
}

const ZH: CjkSpec = {
  digits: ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'],
  ten: '十',
  hundred: '百',
  thousand: '千',
  myriad: '万',
  zero: '零',
  dropLeadingOne: true,
  dropOneBefore: [],
  sep: '',
};

const JA_KANJI: CjkSpec = {
  digits: ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'],
  ten: '十',
  hundred: '百',
  thousand: '千',
  myriad: '万',
  zero: '零',
  dropLeadingOne: true,
  dropOneBefore: ['hundred', 'thousand'],
  sep: '',
};

const KO: CjkSpec = {
  digits: ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'],
  ten: '십',
  hundred: '백',
  thousand: '천',
  myriad: '만',
  zero: '영',
  dropLeadingOne: true,
  dropOneBefore: ['hundred', 'thousand', 'myriad'],
  sep: '',
};

/* Romanisations, generated with the same shape so they stay in sync. */

const JA_ROMAJI: CjkSpec = {
  digits: ['', 'ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyū'],
  ten: 'jū',
  hundred: 'hyaku',
  thousand: 'sen',
  myriad: 'man',
  zero: 'rei',
  dropLeadingOne: true,
  dropOneBefore: ['hundred', 'thousand'],
  sep: '-',
};

const KO_ROMAN: CjkSpec = {
  digits: ['', 'il', 'i', 'sam', 'sa', 'o', 'yuk', 'chil', 'pal', 'gu'],
  ten: 'sip',
  hundred: 'baek',
  thousand: 'cheon',
  myriad: 'man',
  zero: 'yeong',
  dropLeadingOne: true,
  dropOneBefore: ['hundred', 'thousand', 'myriad'],
  sep: '-',
};

const ZH_PINYIN: CjkSpec = {
  digits: ['', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'],
  ten: 'shí',
  hundred: 'bǎi',
  thousand: 'qiān',
  myriad: 'wàn',
  zero: 'líng',
  dropLeadingOne: true,
  dropOneBefore: [],
  sep: ' ',
};

/* ── Vietnamese ─────────────────────────────────────────────────── */

const VI_UNITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

function viBelow100(n: number): string {
  if (n < 10) return VI_UNITS[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  if (t === 1) {
    if (u === 0) return 'mười';
    if (u === 5) return 'mười lăm';
    return `mười ${VI_UNITS[u]}`;
  }
  const head = `${VI_UNITS[t]} mươi`;
  if (u === 0) return head;
  if (u === 1) return `${head} mốt`;
  if (u === 4) return `${head} tư`;
  if (u === 5) return `${head} lăm`;
  return `${head} ${VI_UNITS[u]}`;
}

function viBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return viBelow100(r);
  const head = `${VI_UNITS[h]} trăm`;
  if (!r) return head;
  // "linh" fills the empty tens slot: 101 = một trăm linh một.
  if (r < 10) return `${head} linh ${VI_UNITS[r]}`;
  return `${head} ${viBelow100(r)}`;
}

/* ── Thai ───────────────────────────────────────────────────────── */

const TH_UNITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const TH_ROMAN = ['sun', 'nueng', 'song', 'sam', 'si', 'ha', 'hok', 'chet', 'paet', 'kao'];

/* ── Hindi (1–100 are individually irregular) ───────────────────── */

const HI_1_100 = [
  'शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ','दस',
  'ग्यारह','बारह','तेरह','चौदह','पंद्रह','सोलह','सत्रह','अठारह','उन्नीस','बीस',
  'इक्कीस','बाईस','तेईस','चौबीस','पच्चीस','छब्बीस','सत्ताईस','अट्ठाईस','उनतीस','तीस',
  'इकतीस','बत्तीस','तैंतीस','चौंतीस','पैंतीस','छत्तीस','सैंतीस','अड़तीस','उनतालीस','चालीस',
  'इकतालीस','बयालीस','तैंतालीस','चौवालीस','पैंतालीस','छियालीस','सैंतालीस','अड़तालीस','उनचास','पचास',
  'इक्यावन','बावन','तिरेपन','चौवन','पचपन','छप्पन','सत्तावन','अट्ठावन','उनसठ','साठ',
  'इकसठ','बासठ','तिरेसठ','चौंसठ','पैंसठ','छियासठ','सड़सठ','अड़सठ','उनहत्तर','सत्तर',
  'इकहत्तर','बहत्तर','तिहत्तर','चौहत्तर','पचहत्तर','छिहत्तर','सतहत्तर','अठहत्तर','उन्यासी','अस्सी',
  'इक्यासी','बयासी','तिरासी','चौरासी','पचासी','छियासी','सतासी','अठासी','नवासी','नब्बे',
  'इक्यानवे','बानवे','तिरानवे','चौरानवे','पचानवे','छियानवे','सत्तानवे','अट्ठानवे','निन्यानवे','सौ',
];

function hiNumber(n: number): string {
  if (n <= 100) return HI_1_100[n];
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (mil) {
    const head = `${hiNumber(mil)} हज़ार`;
    return rest ? `${head} ${hiNumber(rest)}` : head;
  }
  const h = Math.floor(n / 100);
  const r = n % 100;
  const head = `${HI_1_100[h]} सौ`;
  return r ? `${head} ${HI_1_100[r]}` : head;
}

/* ── Arabic ─────────────────────────────────────────────────────── */

const AR_UNITS = [
  'صفر',
  'واحد',
  'اثنان',
  'ثلاثة',
  'أربعة',
  'خمسة',
  'ستة',
  'سبعة',
  'ثمانية',
  'تسعة',
  'عشرة',
];
const AR_TEENS = [
  '',
  'أحد عشر',
  'اثنا عشر',
  'ثلاثة عشر',
  'أربعة عشر',
  'خمسة عشر',
  'ستة عشر',
  'سبعة عشر',
  'ثمانية عشر',
  'تسعة عشر',
];
const AR_TENS = [
  '',
  '',
  'عشرون',
  'ثلاثون',
  'أربعون',
  'خمسون',
  'ستون',
  'سبعون',
  'ثمانون',
  'تسعون',
];
const AR_HUNDREDS = [
  '',
  'مائة',
  'مائتان',
  'ثلاثمائة',
  'أربعمائة',
  'خمسمائة',
  'ستمائة',
  'سبعمائة',
  'ثمانمائة',
  'تسعمائة',
];

function arBelow100(n: number): string {
  if (n <= 10) return AR_UNITS[n];
  if (n < 20) return AR_TEENS[n - 10];
  const t = Math.floor(n / 10);
  const u = n % 10;
  // Units precede tens and are joined with و: واحد وعشرون.
  return u ? `${AR_UNITS[u]} و${AR_TENS[t]}` : AR_TENS[t];
}

function arBelow1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (!h) return arBelow100(r);
  return r ? `${AR_HUNDREDS[h]} و${arBelow100(r)}` : AR_HUNDREDS[h];
}

function arNumber(n: number): string {
  if (n === 0) return AR_UNITS[0];
  const mil = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!mil) return arBelow1000(rest);
  const head = arabicScale(mil, 'ألف', 'ألفان', 'آلاف');
  return rest ? `${head} و${arBelow1000(rest)}` : head;
}


/* ── Exact large integers, with language-specific scale naming ──── */
type Generator = (n: number) => { word: string; pronunciation?: string };
type Scale = (group: number, power: number) => string;
function groups(n: number, base: number, spell: Scale, separator = ' '): string {
  const out: string[] = [];
  for (let power = 0; n > 0; power++, n = Math.floor(n / base)) {
    const part = n % base;
    if (part) out.unshift(spell(part, power));
  }
  return out.join(separator);
}
function inflect(n: number, forms: string[]): string {
  const u = n % 10, t = n % 100;
  return forms[t >= 11 && t <= 14 ? 2 : u === 1 ? 0 : u >= 2 && u <= 4 ? 1 : 2];
}
function arabicScale(n: number, singular: string, dual: string, plural: string): string {
  if (n === 1) return singular;
  if (n === 2) return dual;
  return `${arBelow1000(n)} ${n >= 3 && n <= 10 ? plural : singular}`;
}
function largeWestern(n: number, low: (n: number) => string, scale: Scale, join = ' '): string {
  const upper = Math.floor(n / 1_000_000);
  const lower = n % 1_000_000;
  return upper ? [groups(upper, 1000, (g,p) => scale(g,p+2)), lower ? low(lower) : ''].filter(Boolean).join(join) : low(n);
}
const western = (n: number, low: (n: number)=>string, below: (n:number)=>string, names: string[][], one?: string) =>
  largeWestern(n,low,(g,p)=>`${g===1 && one ? one : below(g)} ${names[p-2][g===1?0:1]}`);
function spanish(n:number):string {
  // Spanish uses long scale: 10^9 is mil millones, not a billion.
  if(n<1e6) return esNumber(n);
  const b=Math.floor(n/1e12), m=Math.floor(n/1e6)%1e6, r=n%1e6;
  const noun=(x:number,label:string,plural:string)=>x===1?'un '+label:esNumber(x).replace(/veintiuno$/,'veintiún').replace(/uno$/,'un')+' '+plural;
  return [b?noun(b,'billón','billones'):'',m?noun(m,'millón','millones'):'',r?esNumber(r):''].filter(Boolean).join(' ');
}
function eastAsian(n: number, spec: CjkSpec, powers: string[], chinese=false, japaneseRoman=false): string {
  if (!n) return spec.zero;
  const out: string[] = [];
  const chunks: number[] = [];
  for(;n>0;n=Math.floor(n/10000)) chunks.unshift(n%10000);
  let gap=false;
  for(let i=0;i<chunks.length;i++){
    const value=chunks[i], power=chunks.length-1-i;
    if(!value){if(out.length)gap=true;continue;}
    if(chinese && out.length && (gap || value<1000)) out.push(spec.zero);
    gap=false;
    let part:string;
    if(chinese){
      const units=[spec.thousand,spec.hundred,spec.ten,''];
      const digits=String(value).padStart(4,'0').split('').map(Number);
      const pieces:string[]=[]; let skipped=false;
      digits.forEach((d,j)=>{
        if(!d){if(pieces.length)skipped=true;return;}
        if(skipped)pieces.push(spec.zero);
        skipped=false;
        const omit=d===1&&j===2&&!pieces.length&&!out.length;
        pieces.push((omit?'':spec.digits[d])+units[j]);
      });
      part=pieces.join(spec.sep);
    }else{
      part=cjkBelow10000(value,spec);
      if(japaneseRoman) part=part.replace(/san-?hyaku/g,'sanbyaku').replace(/roku-?hyaku/g,'roppyaku').replace(/hachi-?hyaku/g,'happyaku').replace(/san-?sen/g,'sanzen').replace(/hachi-?sen/g,'hassen');
      if(value===1&&power===1&&spec.dropOneBefore.includes('myriad'))part='';
    }
    // A scale is attached in script; romanised words use separators.
    out.push(part+(power?(part?spec.sep:'')+powers[power-1]:''));
  }
  return out.join(spec.sep);
}
function thai(n:number, roman=false):string{
  if(!n)return roman?TH_ROMAN[0]:TH_UNITS[0];
  const names=roman?['','sip','roi','phan','muen','saen']:['','สิบ','ร้อย','พัน','หมื่น','แสน'];
  const digits=roman?TH_ROMAN:TH_UNITS, sep=roman?'-':'';
  function block(g:number):string{
    const out:string[]=[];
    const str=String(g);
    [...str].forEach((ch,i)=>{
      const d=Number(ch), p=str.length-1-i;if(!d)return;
      if(p===1)out.push(d===1?names[p]:d===2?(roman?'yi-':'ยี่')+names[p]:digits[d]+sep+names[p]);
      else if(p===0)out.push(d===1&&out.length?(roman?'et':'เอ็ด'):digits[d]);
      else out.push(digits[d]+sep+names[p]);
    });
    return out.join(sep);
  }
  const million=roman?'lan':'ล้าน';
  const top=Math.floor(n/1e6), rest=n%1e6;
  return top?[thai(top,roman),million,rest?block(rest):''].filter(Boolean).join(sep):block(rest);
}
function hindi(n:number):string{
  if(n<1000)return hiNumber(n);
  const scales:[number,string][]=[[1e13,'नील'],[1e11,'खरब'],[1e9,'अरब'],[1e7,'करोड़'],[1e5,'लाख'],[1e3,'हज़ार']];
  const out:string[]=[];
  for(const [size,label] of scales){const q=Math.floor(n/size);if(q){out.push(hiNumber(q)+' '+label);n%=size;}}
  if(n)out.push(hiNumber(n));return out.join(' ');
}
function vietnamese(n:number):string{
  if(!n)return 'không';
  if(n>=1e9){
    const high=Math.floor(n/1e9),low=n%1e9;
    return vietnamese(high)+' tỷ'+(low?' '+vietnamese(low):'');
  }
  return groups(n,1000,(g,p)=>(p===0 && n>=1000 && g<100?'không trăm '+(g<10?'linh ':''):'')+viBelow1000(g)+(['',' nghìn',' triệu'][p]));
}
const cardinal:Record<string,Generator>={
  en:n=>({word:n===0?'zero':groups(n,1000,(g,p)=>enBelow1000(g)+['',' thousand',' million',' billion',' trillion'][p])}),
  es:n=>({word:spanish(n)}),
  fr:n=>({word:western(n,frNumber,frBelow1000,[['million','millions'],['milliard','milliards'],['billion','billions']],'un')}),
  it:n=>({word:western(n,itNumber,itBelow1000,[['milione','milioni'],['miliardo','miliardi'],['bilione','bilioni']],'un')}),
  pt:n=>({word:western(n,ptNumber,ptBelow1000,[['milhão','milhões'],['bilhão','bilhões'],['trilhão','trilhões']],'um')}),
  de:n=>({word:western(n,deNumber,deBelow1000,[['Million','Millionen'],['Milliarde','Milliarden'],['Billion','Billionen']],'eine')}),
  nl:n=>({word:western(n,nlNumber,nlBelow1000,[['miljoen','miljoen'],['miljard','miljard'],['biljoen','biljoen']],'een')}),
  sv:n=>({word:western(n,svNumber,g=>svBelow1000(g).replace(/ett$/,'en'),[['miljon','miljoner'],['miljard','miljarder'],['biljon','biljoner']],'en')}),
  ru:n=>({word:largeWestern(n,ruNumber,(g,p)=>ruBelow1000(g)+' '+inflect(g,[['миллион','миллиона','миллионов'],['миллиард','миллиарда','миллиардов'],['триллион','триллиона','триллионов']][p-2]))}),
  pl:n=>({word:largeWestern(n,plNumber,(g,p)=>(g===1?'':plBelow1000(g)+' ')+((g===1)?[['milion','miliony','milionów'],['miliard','miliardy','miliardów'],['bilion','biliony','bilionów']][p-2][0]:inflect(g,[['milionów','miliony','milionów'],['miliardów','miliardy','miliardów'],['bilionów','biliony','bilionów']][p-2])))}),
  tr:n=>({word:western(n,trNumber,trBelow1000,[['milyon','milyon'],['milyar','milyar'],['trilyon','trilyon']],'bir')}),
  ar:n=>({word:largeWestern(n,arNumber,(g,p)=>arabicScale(g,...([['مليون','مليونان','ملايين'],['مليار','ملياران','مليارات'],['تريليون','تريليونان','تريليونات']][p-2] as [string,string,string])),' و')}),
  hi:n=>({word:hindi(n)}),
  vi:n=>({word:vietnamese(n)}),
  th:n=>({word:thai(n),pronunciation:thai(n,true)}),
  zh:n=>({word:eastAsian(n,ZH,['万','亿'],true),pronunciation:eastAsian(n,ZH_PINYIN,['wàn','yì'],true)}),
  ja:n=>({word:eastAsian(n,JA_KANJI,['万','億','兆']),pronunciation:eastAsian(n,JA_ROMAJI,['man','oku','chō'],false,true)}),
  ko:n=>({word:eastAsian(n,KO,['만','억','조']),pronunciation:eastAsian(n,KO_ROMAN,['man','eok','jo'])}),
};
export const MAX_GENERATED_NUMBER = 999_999_999_999_999;
/** Mandarin's larger named units vary by context; use the unambiguous 亿 range. */
export function cardinalLimit(language:string):number|null {
  return supportsInfiniteCounting(language) ? language==='zh'?999_999_999_999:MAX_GENERATED_NUMBER : null;
}
export function supportsInfiniteCounting(language:string):boolean {
  return Object.hasOwn(cardinal,language);
}
/** Accept supported scripts' decimal numeral keyboards, without interpreting
 * letters, signs, fractions, grouping separators or scientific notation. */
export function normalizeDecimalDigits(input:string):string|null{
  const text=input.trim();
  if(!text)return null;
  const zeroes=[0x30,0x660,0x6f0,0x966,0xe50,0xff10];
  let out='';
  for(const ch of text){
    const code=ch.codePointAt(0)!;
    const base=zeroes.find(z=>code>=z&&code<=z+9);
    if(base===undefined)return null;
    out+=String(code-base);
  }
  return out;
}
export function parseCountingNumber(value:number|bigint|string):bigint|null{
  if(typeof value==='number' && (!Number.isSafeInteger(value)||value<0))return null;
  if(typeof value==='string'){
    const digits=normalizeDecimalDigits(value);
    if(digits===null)return null;
    value=digits;
  }
  try{const n=BigInt(value);return n>=0n?n:null;}catch{return null;}
}

/** Place-value jumps are exact even beyond the safe integer boundary. */
export function shiftCountingNumber(value:bigint,step:bigint,direction:-1|1):bigint|null{
  if(value<0n||step<=0n)return null;
  const next=value+step*BigInt(direction);
  return next>=0n?next:null;
}
export function generateNumber(value:number|bigint|string, language:string):GeneratedNumber|null{
  const n=parseCountingNumber(value),limit=cardinalLimit(language);
  if(n===null||limit===null)return null;
  const gen=cardinal[language];
  if(n<=BigInt(limit)){
    return {...gen(Number(n)),translation:cardinal.en(Number(n)).word,reading:'cardinal',decimal:n.toString()};
  }
  // Exact, arbitrary precision digit reading; never wrap or silently substitute.
  const digits=[...n.toString()].map(Number);
  const words=digits.map(d=>gen(d));
  return {word:words.map(w=>w.word).join(' '),translation:digits.map(d=>EN_UNITS[d]).join(' '),
    pronunciation:words.every(w=>w.pronunciation)?words.map(w=>w.pronunciation).join(' '):undefined,reading:'digits',decimal:n.toString()};
}
export const COUNT_START_KEY='lok-lingu-count-start';
export function getCountingStart():bigint{
  try{return parseCountingNumber(localStorage.getItem(COUNT_START_KEY)??'1')??1n;}catch{return 1n;}
}

/** Speech recognizers often return digits rather than words. Accept an exact,
 * complete integer transcription only, never partial text or typed answers. */
export function matchesSpokenNumber(transcript:string,decimal:string|undefined,language='en'):boolean{
  if(decimal===undefined)return false;
  const input=transcript.trim();
  if(normalizeDecimalDigits(input)!==null)return parseCountingNumber(input)?.toString()===decimal;
  const target=parseCountingNumber(decimal);
  if(target===null)return false;
  try{
    const format=new Intl.NumberFormat(language,{maximumFractionDigits:0});
    // Accept exactly the platform's localized integer, with standard spaces
    // normalized; never strip a possible decimal separator indiscriminately.
    const normalized=(v:string)=>v.replace(/[\u00a0\u202f]/g,' ');
    return normalized(input)===normalized(format.format(target)) ||
      input===new Intl.NumberFormat(language,{useGrouping:false,maximumFractionDigits:0}).format(target);
  }catch{return false;}
}
