import {VOCAB_LANGS} from './vocabulary-languages.ts';
// First ten ordinal forms: common standalone ordering/ranking form. In languages
// with gender/case, masculine singular nominative/default is used as noted.
const ordinalRows = `
es|primero|segundo|tercero|cuarto|quinto|sexto|séptimo|octavo|noveno|décimo
fr|premier|deuxième|troisième|quatrième|cinquième|sixième|septième|huitième|neuvième|dixième
it|primo|secondo|terzo|quarto|quinto|sesto|settimo|ottavo|nono|decimo
de|erste|zweite|dritte|vierte|fünfte|sechste|siebte|achte|neunte|zehnte
ja|第一|第二|第三|第四|第五|第六|第七|第八|第九|第十
ko|첫 번째|두 번째|세 번째|네 번째|다섯 번째|여섯 번째|일곱 번째|여덟 번째|아홉 번째|열 번째
pt|primeiro|segundo|terceiro|quarto|quinto|sexto|sétimo|oitavo|nono|décimo
zh|第一|第二|第三|第四|第五|第六|第七|第八|第九|第十
ru|первый|второй|третий|четвёртый|пятый|шестой|седьмой|восьмой|девятый|десятый
ar|الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر
hi|पहला|दूसरा|तीसरा|चौथा|पाँचवाँ|छठा|सातवाँ|आठवाँ|नौवाँ|दसवाँ
nl|eerste|tweede|derde|vierde|vijfde|zesde|zevende|achtste|negende|tiende
pl|pierwszy|drugi|trzeci|czwarty|piąty|szósty|siódmy|ósmy|dziewiąty|dziesiąty
sv|första|andra|tredje|fjärde|femte|sjätte|sjunde|åttonde|nionde|tionde
tr|birinci|ikinci|üçüncü|dördüncü|beşinci|altıncı|yedinci|sekizinci|dokuzuncu|onuncu
th|ที่หนึ่ง|ที่สอง|ที่สาม|ที่สี่|ที่ห้า|ที่หก|ที่เจ็ด|ที่แปด|ที่เก้า|ที่สิบ
vi|thứ nhất|thứ hai|thứ ba|thứ tư|thứ năm|thứ sáu|thứ bảy|thứ tám|thứ chín|thứ mười
`.trim().split('\n');
const ordinalRecord:Record<string,string[]> = Object.fromEntries(ordinalRows.map(row=>{const [lang,...words]=row.split('|');if(words.length!==10||words.some(w=>!w.trim()))throw Error('Malformed ordinal row '+lang);return [lang,words];}));
const ordinalNames=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
export interface EverydayNumber {id:string;answer:string;word:string;meaning:string}
export function ordinalDeck(lang:string):EverydayNumber[]{
  if(!Object.hasOwn(ordinalRecord,lang))return [];
  return ordinalRecord[lang].map((word,i)=>({id:'ordinal-'+(i+1),answer:String(i+1),word,meaning:ordinalNames[i]}));
}
// Curated clock examples, not a general clock grammar generator.
// Times are 24-hour reference values. Where the spoken language uses 12-hour
// time, include an explicit morning/afternoon/evening cue when needed.
const timeRows = `
00:00|midnight|medianoche|minuit|mezzanotte|Mitternacht|真夜中|자정|meia-noite|午夜|полночь|منتصف الليل|आधी रात|middernacht|północ|midnatt|gece yarısı|เที่ยงคืน|nửa đêm
06:00|six in the morning|las seis de la mañana|six heures du matin|le sei del mattino|sechs Uhr morgens|午前六時|오전 여섯 시|seis da manhã|早上六点|шесть утра|السادسة صباحًا|सुबह छह बजे|zes uur 's ochtends|szósta rano|klockan sex på morgonen|sabah saat altı|หกโมงเช้า|sáu giờ sáng
07:30|half past seven in the morning|las siete y media de la mañana|sept heures et demie du matin|le sette e mezza del mattino|halb acht morgens|午前七時半|오전 일곱 시 반|sete e meia da manhã|早上七点半|половина восьмого утра|السابعة والنصف صباحًا|सुबह साढ़े सात बजे|half acht 's ochtends|wpół do ósmej rano|halv åtta på morgonen|sabah yedi buçuk|เจ็ดโมงครึ่งตอนเช้า|bảy giờ rưỡi sáng
12:00|noon|mediodía|midi|mezzogiorno|Mittag|正午|정오|meio-dia|中午十二点|полдень|الظهر|दोपहर बारह बजे|twaalf uur 's middags|południe|tolv på dagen|öğle vakti|เที่ยงวัน|mười hai giờ trưa
14:15|quarter past two in the afternoon|las dos y cuarto de la tarde|quatorze heures quinze|le due e un quarto del pomeriggio|vierzehn Uhr fünfzehn|午後二時十五分|오후 두 시 십오 분|duas e quinze da tarde|下午两点十五分|четверть третьего дня|الثانية والربع بعد الظهر|दोपहर सवा दो बजे|kwart over twee 's middags|kwadrans po drugiej po południu|kvart över två på eftermiddagen|öğleden sonra ikiyi çeyrek geçiyor|บ่ายสองโมงสิบห้านาที|hai giờ mười lăm phút chiều
18:30|half past six in the evening|las seis y media de la tarde|dix-huit heures trente|le sei e mezza di sera|achtzehn Uhr dreißig|午後六時半|오후 여섯 시 반|seis e meia da tarde|傍晚六点半|половина седьмого вечера|السادسة والنصف مساءً|शाम साढ़े छह बजे|half zeven 's avonds|wpół do siódmej wieczorem|halv sju på kvällen|akşam altı buçuk|สิบแปดนาฬิกาสามสิบนาที|sáu giờ rưỡi tối
23:45|quarter to midnight|las doce menos cuarto de la noche|vingt-trois heures quarante-cinq|le undici e tre quarti di sera|dreiundzwanzig Uhr fünfundvierzig|午後十一時四十五分|오후 열한 시 사십오 분|onze e quarenta e cinco da noite|晚上十一点四十五分|без четверти двенадцать ночи|الحادية عشرة وخمس وأربعون دقيقة ليلًا|रात पौने बारह बजे|kwart voor twaalf 's nachts|za kwadrans północ|kvart i tolv på kvällen|gece on ikiye çeyrek var|ห้าทุ่มสี่สิบห้านาที|mười một giờ bốn mươi lăm phút đêm
`.trim().split('\n');
const clocks=timeRows.map((row,i)=>{const [answer,meaning,...forms]=row.split('|');if(forms.length!==VOCAB_LANGS.length||forms.some(x=>!x.trim()))throw Error('Malformed clock row '+i);return {id:'clock-'+answer,answer,meaning,forms:Object.fromEntries(VOCAB_LANGS.map((lang,j)=>[lang,forms[j]]))};});
export function clockDeck(lang:string):EverydayNumber[]{
  if(!VOCAB_LANGS.some(l=>l===lang))return [];
  return clocks.map(c=>({id:c.id,answer:c.answer,meaning:c.meaning,word:c.forms[lang]}));
}

// Example currency expressions, not real prices, exchange rates or universal
// currency per language. Amounts are fixed whole currency units.
const currencyRows = `
es|EUR|cinco euros|veinte euros|cien euros
fr|EUR|cinq euros|vingt euros|cent euros
it|EUR|cinque euro|venti euro|cento euro
de|EUR|fünf Euro|zwanzig Euro|einhundert Euro
ja|JPY|五円|二十円|百円
ko|KRW|오 원|이십 원|백 원
pt|BRL|cinco reais|vinte reais|cem reais
zh|CNY|五元|二十元|一百元
ru|RUB|пять рублей|двадцать рублей|сто рублей
ar|EGP|خمسة جنيهات مصرية|عشرون جنيهًا مصريًا|مئة جنيه مصري
hi|INR|पाँच रुपये|बीस रुपये|सौ रुपये
nl|EUR|vijf euro|twintig euro|honderd euro
pl|PLN|pięć złotych|dwadzieścia złotych|sto złotych
sv|SEK|fem kronor|tjugo kronor|hundra kronor
tr|TRY|beş lira|yirmi lira|yüz lira
th|THB|ห้าบาท|ยี่สิบบาท|หนึ่งร้อยบาท
vi|VND|năm đồng|hai mươi đồng|một trăm đồng
`.trim().split('\n');
const currencyRecord:Record<string,{code:string;forms:string[]}>=Object.fromEntries(currencyRows.map(row=>{
  const [lang,code,...forms]=row.split('|');
  if(!/^[A-Z]{3}$/.test(code)||forms.length!==3||forms.some(w=>!w.trim()))throw Error('Malformed currency row '+lang);
  return [lang,{code,forms}];
}));
export function currencyDeck(lang:string):EverydayNumber[]{
  if(!Object.hasOwn(currencyRecord,lang))return [];
  const {code,forms}=currencyRecord[lang];
  const answers=['5','20','100'];
  return forms.map((word,i)=>({id:'currency-'+code+'-'+answers[i],answer:answers[i],word,meaning:answers[i]+' '+code}));
}
