// Authored reading hints for common vocabulary. Romanizations are aids,
// not phonetic transcriptions or native-reviewed certifications.
export const READING_LANGS=['ja','ko','zh','ru','ar','hi','th'] as const;
export const READING_ROWS = `
body_parts|head|atama|meori|tóu|golova|ra's|sir|sisa
body_parts|eye|me|nun|yǎnjing|glaz|ayn|aankh|ta
body_parts|ear|mimi|gwi|ěrduo|ukho|udhun|kaan|hu
body_parts|nose|hana|ko|bízi|nos|anf|naak|chamuk
body_parts|mouth|kuchi|ip|zuǐ|rot|fam|munh|pak
body_parts|hand|te|son|shǒu|ruka|yad|haath|mue
body_parts|foot|ashi|bal|jiǎo|stopa|qadam|pair|thao
body_parts|tooth|ha|i|yáchǐ|zub|sinn|daant|fan
body_parts|heart|shinzō|simjang|xīnzàng|serdtse|qalb|dil|huachai
body_parts|knee|hiza|mureup|xīgài|koleno|rukba|ghutna|khao
nature|tree|ki|namu|shù|derevo|shajara|ped|ton mai
nature|flower|hana|kkot|huā|tsvetok|zahra|phool|dok mai
nature|river|kawa|gang|hé|reka|nahr|nadi|mae nam
nature|mountain|yama|san|shān|gora|jabal|pahaad|phu khao
nature|sea|umi|bada|hǎi|more|bahr|samudra|thale
nature|forest|mori|sup|sēnlín|les|ghaba|jangal|pa
nature|lake|mizuumi|hosu|hú|ozero|buhayra|jheel|thale sap
nature|stone|ishi|dol|shítou|kamen'|hajar|patthar|hin
nature|leaf|ha|ip|yèzi|list|waraqa|patta|bai mai
nature|island|shima|seom|dǎo|ostrov|jazira|dweep|ko
verbs|to eat|taberu|meokda|chī|yest'|akala|khaana|kin
verbs|to drink|nomu|masida|hē|pit'|shariba|peena|duem
verbs|to sleep|nemuru|jada|shuìjiào|spat'|naama|sona|non
verbs|to go|iku|gada|qù|idti|dhahaba|jaana|pai
verbs|to come|kuru|oda|lái|prikhodit'|jaa'a|aana|ma
verbs|to read|yomu|ikda|dú|chitat'|qara'a|padhna|an
verbs|to write|kaku|sseuda|xiě|pisat'|kataba|likhna|khian
verbs|to speak|hanasu|malhada|shuō|govorit'|takallama|bolna|phut
verbs|to listen|kiku|deutda|tīng|slushat'|istama'a|sunna|fang
verbs|to see|miru|boda|kànjiàn|videt'|ra'a|dekhna|hen
verbs|to learn|manabu|baeuda|xuéxí|uchit'sya|ta'allama|seekhna|rian ru
verbs|to understand|rikai suru|ihaehada|lǐjiě|ponimat'|fahima|samajhna|khao chai
verbs|to buy|kau|sada|mǎi|pokupat'|ishtara|khareedna|sue
verbs|to sell|uru|palda|mài|prodavat'|baa'a|bechna|khai
verbs|to open|akeru|yeolda|dǎkāi|otkryvat'|fataha|kholna|poet
verbs|to close|shimeru|datda|guānbì|zakryvat'|aghlaqa|band karna|pit
verbs|to wait|matsu|gidarida|děngdài|zhdat'|intazara|intezaar karna|ro
verbs|to help|tasukeru|dopda|bāngzhù|pomogat'|saa'ada|madad karna|chuai
verbs|to play|asobu|nolda|wán|igrat'|la'iba|khelna|len
verbs|to walk|aruku|geotda|zǒulù|khodit' peshkom|masha|paidal chalna|doen
verbs|to work|hataraku|ilhada|gōngzuò|rabotat'|'amila|kaam karna|tham ngan
verbs|to cook|ryouri suru|yorihada|zuòfàn|gotovit'|tabakha|khaana banana|tham ahan
verbs|to give|ataeru|juda|gěi|davat'|a'ta|dena|hai
verbs|to find|mitsukeru|chatda|zhǎodào|nakhodit'|wajada|dhoondhna|ha choe
verbs|to make|tsukuru|mandeulda|zhìzuò|delat'|sana'a|banana|tham
verbs|to ask|tazuneru|mutda|wèn|sprashivat'|yas'al|poochhna|tham
verbs|to answer|kotaeru|daedapada|huídá|otvechat'|yujeeb|javaab dena|top
verbs|to remember|omoidasu|gieokhada|jìde|pomnit'|yatadhakkar|yaad rakhna|cham
verbs|to forget|wasureru|itda|wàngjì|zabyvat'|yansa|bhoolna|luem
verbs|to swim|oyogu|suyeonghada|yóuyǒng|plavat'|yasbah|tairna|wai nam
verbs|to dance|odoru|chumchuda|tiàowǔ|tantsevat'|yarqus|naachna|ten ram
verbs|to sing|utau|noraehada|chànggē|pet'|yughanni|gaana|rong phleng
verbs|to draw|egaku|geurida|huàhuà|risovat'|yarsum|chitra banana|wat rup
verbs|to travel|ryokou suru|yeohaenghada|lǚxíng|puteshestvovat'|yusaafir|yaatra karna|doen thang
verbs|to choose|erabu|goreuda|xuǎnzé|vybirat'|yakhtaar|chunna|lueak
verbs|to wash|arau|ssitda|xǐ|myt'|yaghsil|dhona|lang
`.trim().split('\n');
