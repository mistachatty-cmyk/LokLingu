// Parallel everyday vocabulary. Translation order is fixed; rows are checked at load.
// Editorial draft: native-language review is a separate release gate.
export { VOCAB_LANGS } from './vocabulary-languages.ts';
export const VOCAB_ROWS = `
body_parts|head|cabeza|tête|testa|Kopf|頭|머리|cabeça|头|голова|رأس|सिर|hoofd|głowa|huvud|baş|ศีรษะ|đầu
body_parts|eye|ojo|œil|occhio|Auge|目|눈|olho|眼睛|глаз|عين|आँख|oog|oko|öga|göz|ตา|mắt
body_parts|ear|oreja|oreille|orecchio|Ohr|耳|귀|orelha|耳朵|ухо|أذن|कान|oor|ucho|öra|kulak|หู|tai
body_parts|nose|nariz|nez|naso|Nase|鼻|코|nariz|鼻子|нос|أنف|नाक|neus|nos|näsa|burun|จมูก|mũi
body_parts|mouth|boca|bouche|bocca|Mund|口|입|boca|嘴|рот|فم|मुँह|mond|usta|mun|ağız|ปาก|miệng
body_parts|hand|mano|main|mano|Hand|手|손|mão|手|рука|يد|हाथ|hand|dłoń|hand|el|มือ|bàn tay
body_parts|foot|pie|pied|piede|Fuß|足|발|pé|脚|стопа|قدم|पैर|voet|stopa|fot|ayak|เท้า|bàn chân
body_parts|tooth|diente|dent|dente|Zahn|歯|이|dente|牙齿|зуб|سن|दाँत|tand|ząb|tand|diş|ฟัน|răng
body_parts|heart|corazón|cœur|cuore|Herz|心臓|심장|coração|心脏|сердце|قلب|दिल|hart|serce|hjärta|kalp|หัวใจ|tim
body_parts|knee|rodilla|genou|ginocchio|Knie|膝|무릎|joelho|膝盖|колено|ركبة|घुटना|knie|kolano|knä|diz|เข่า|đầu gối
family|mother|madre|mère|madre|Mutter|母|어머니|mãe|母亲|мать|أم|माँ|moeder|matka|mor|anne|แม่|mẹ
family|father|padre|père|padre|Vater|父|아버지|pai|父亲|отец|أب|पिता|vader|ojciec|far|baba|พ่อ|cha
family|son|hijo|fils|figlio|Sohn|息子|아들|filho|儿子|сын|ابن|बेटा|zoon|syn|son|oğul|ลูกชาย|con trai
family|daughter|hija|fille|figlia|Tochter|娘|딸|filha|女儿|дочь|ابنة|बेटी|dochter|córka|dotter|kız evlat|ลูกสาว|con gái
family|grandmother|abuela|grand-mère|nonna|Großmutter|祖母|할머니|avó|祖母|бабушка|جدة|दादी|grootmoeder|babcia|farmor|büyükanne|คุณย่า|bà
family|grandfather|abuelo|grand-père|nonno|Großvater|祖父|할아버지|avô|祖父|дедушка|جد|दादा|grootvader|dziadek|farfar|büyükbaba|คุณปู่|ông
family|husband|esposo|mari|marito|Ehemann|夫|남편|marido|丈夫|муж|زوج|पति|echtgenoot|mąż|make|koca|สามี|chồng
family|wife|esposa|épouse|moglie|Ehefrau|妻|아내|esposa|妻子|жена|زوجة|पत्नी|echtgenote|żona|maka|eş|ภรรยา|vợ
family|parents|padres|parents|genitori|Eltern|両親|부모님|pais|父母|родители|والدان|माता-पिता|ouders|rodzice|föräldrar|ebeveynler|พ่อแม่|cha mẹ
family|baby|bebé|bébé|neonato|Baby|赤ちゃん|아기|bebê|婴儿|младенец|رضيع|शिशु|baby|niemowlę|bebis|bebek|ทารก|em bé
weather|rain|lluvia|pluie|pioggia|Regen|雨|비|chuva|雨|дождь|مطر|बारिश|regen|deszcz|regn|yağmur|ฝน|mưa
weather|snow|nieve|neige|neve|Schnee|雪|눈|neve|雪|снег|ثلج|बर्फ़|sneeuw|śnieg|snö|kar|หิมะ|tuyết
weather|wind|viento|vent|vento|Wind|風|바람|vento|风|ветер|ريح|हवा|wind|wiatr|vind|rüzgâr|ลม|gió
weather|cloud|nube|nuage|nuvola|Wolke|雲|구름|nuvem|云|облако|سحابة|बादल|wolk|chmura|moln|bulut|เมฆ|mây
weather|storm|tormenta|tempête|tempesta|Sturm|嵐|폭풍|tempestade|暴风雨|буря|عاصفة|तूफ़ान|storm|burza|storm|fırtına|พายุ|bão
weather|fog|niebla|brouillard|nebbia|Nebel|霧|안개|neblina|雾|туман|ضباب|कोहरा|mist|mgła|dimma|sis|หมอก|sương mù
weather|thunder|trueno|tonnerre|tuono|Donner|雷鳴|천둥|trovão|雷声|гром|رعد|गरज|donder|grzmot|åska|gök gürültüsü|ฟ้าร้อง|sấm
weather|rainbow|arcoíris|arc-en-ciel|arcobaleno|Regenbogen|虹|무지개|arco-íris|彩虹|радуга|قوس قزح|इंद्रधनुष|regenboog|tęcza|regnbåge|gökkuşağı|รุ้ง|cầu vồng
weather|temperature|temperatura|température|temperatura|Temperatur|気温|기온|temperatura|气温|температура|درجة الحرارة|तापमान|temperatuur|temperatura|temperatur|sıcaklık|อุณหภูมิ|nhiệt độ
weather|sunshine|luz del sol|soleil|luce del sole|Sonnenschein|日差し|햇빛|luz do sol|阳光|солнечный свет|أشعة الشمس|धूप|zonneschijn|światło słoneczne|solsken|güneş ışığı|แสงแดด|ánh nắng
nature|tree|árbol|arbre|albero|Baum|木|나무|árvore|树|дерево|شجرة|पेड़|boom|drzewo|träd|ağaç|ต้นไม้|cây
nature|flower|flor|fleur|fiore|Blume|花|꽃|flor|花|цветок|زهرة|फूल|bloem|kwiat|blomma|çiçek|ดอกไม้|hoa
nature|river|río|rivière|fiume|Fluss|川|강|rio|河|река|نهر|नदी|rivier|rzeka|flod|nehir|แม่น้ำ|sông
nature|mountain|montaña|montagne|montagna|Berg|山|산|montanha|山|гора|جبل|पहाड़|berg|góra|berg|dağ|ภูเขา|núi
nature|sea|mar|mer|mare|Meer|海|바다|mar|海|море|بحر|समुद्र|zee|morze|hav|deniz|ทะเล|biển
nature|forest|bosque|forêt|foresta|Wald|森|숲|floresta|森林|лес|غابة|जंगल|bos|las|skog|orman|ป่า|rừng
nature|lake|lago|lac|lago|See|湖|호수|lago|湖|озеро|بحيرة|झील|meer|jezioro|sjö|göl|ทะเลสาบ|hồ
nature|stone|piedra|pierre|pietra|Stein|石|돌|pedra|石头|камень|حجر|पत्थर|steen|kamień|sten|taş|หิน|đá
nature|leaf|hoja|feuille|foglia|Blatt|葉|잎|folha|叶子|лист|ورقة|पत्ता|blad|liść|löv|yaprak|ใบไม้|lá
nature|island|isla|île|isola|Insel|島|섬|ilha|岛|остров|جزيرة|द्वीप|eiland|wyspa|ö|ada|เกาะ|đảo
house|door|puerta|porte|porta|Tür|ドア|문|porta|门|дверь|باب|दरवाज़ा|deur|drzwi|dörr|kapı|ประตู|cửa
house|window|ventana|fenêtre|finestra|Fenster|窓|창문|janela|窗户|окно|نافذة|खिड़की|raam|okno|fönster|pencere|หน้าต่าง|cửa sổ
house|chair|silla|chaise|sedia|Stuhl|椅子|의자|cadeira|椅子|стул|كرسي|कुर्सी|stoel|krzesło|stol|sandalye|เก้าอี้|ghế
house|table|mesa|table|tavolo|Tisch|テーブル|탁자|mesa|桌子|стол|طاولة|मेज़|tafel|stół|bord|masa|โต๊ะ|bàn
house|bed|cama|lit|letto|Bett|ベッド|침대|cama|床|кровать|سرير|बिस्तर|bed|łóżko|säng|yatak|เตียง|giường
house|kitchen|cocina|cuisine|cucina|Küche|台所|부엌|cozinha|厨房|кухня|مطبخ|रसोई|keuken|kuchnia|kök|mutfak|ครัว|bếp
house|bathroom|baño|salle de bains|bagno|Badezimmer|浴室|욕실|banheiro|浴室|ванная|حمام|स्नानघर|badkamer|łazienka|badrum|banyo|ห้องน้ำ|phòng tắm
house|mirror|espejo|miroir|specchio|Spiegel|鏡|거울|espelho|镜子|зеркало|مرآة|आईना|spiegel|lustro|spegel|ayna|กระจก|gương
house|floor|suelo|sol|pavimento|Fußboden|床|바닥|chão|地板|пол|أرضية|फ़र्श|vloer|podłoga|golv|zemin|พื้น|sàn
house|lamp|lámpara|lampe|lampada|Lampe|ランプ|램프|lâmpada|灯|лампа|مصباح|दीपक|lamp|lampa|lampa|lamba|โคมไฟ|đèn
clothing|shirt|camisa|chemise|camicia|Hemd|シャツ|셔츠|camisa|衬衫|рубашка|قميص|कमीज़|overhemd|koszula|skjorta|gömlek|เสื้อเชิ้ต|áo sơ mi
clothing|trousers|pantalones|pantalon|pantaloni|Hose|ズボン|바지|calças|裤子|брюки|بنطال|पतलून|broek|spodnie|byxor|pantolon|กางเกง|quần
clothing|dress|vestido|robe|vestito|Kleid|ワンピース|원피스|vestido|连衣裙|платье|فستان|पोशाक|jurk|sukienka|klänning|elbise|ชุดเดรส|váy
clothing|hat|sombrero|chapeau|cappello|Hut|帽子|모자|chapéu|帽子|шляпа|قبعة|टोपी|hoed|kapelusz|hatt|şapka|หมวก|mũ
clothing|shoe|zapato|chaussure|scarpa|Schuh|靴|신발|sapato|鞋|туфля|حذاء|जूता|schoen|but|sko|ayakkabı|รองเท้า|giày
clothing|sock|calcetín|chaussette|calzino|Socke|靴下|양말|meia|袜子|носок|جورب|मोज़ा|sok|skarpetka|strumpa|çorap|ถุงเท้า|tất
clothing|coat|abrigo|manteau|cappotto|Mantel|コート|코트|casaco|大衣|пальто|معطف|कोट|jas|płaszcz|kappa|palto|เสื้อโค้ต|áo khoác
clothing|glove|guante|gant|guanto|Handschuh|手袋|장갑|luva|手套|перчатка|قفاز|दस्ताना|handschoen|rękawiczka|handske|eldiven|ถุงมือ|găng tay
clothing|belt|cinturón|ceinture|cintura|Gürtel|ベルト|벨트|cinto|腰带|ремень|حزام|बेल्ट|riem|pasek|bälte|kemer|เข็มขัด|thắt lưng
clothing|scarf|bufanda|écharpe|sciarpa|Schal|マフラー|목도리|cachecol|围巾|шарф|وشاح|दुपट्टा|sjaal|szalik|halsduk|atkı|ผ้าพันคอ|khăn quàng
sports|football|fútbol|football|calcio|Fußball|サッカー|축구|futebol|足球|футбол|كرة القدم|फ़ुटबॉल|voetbal|piłka nożna|fotboll|futbol|ฟุตบอล|bóng đá
sports|basketball|baloncesto|basket-ball|pallacanestro|Basketball|バスケットボール|농구|basquete|篮球|баскетбол|كرة السلة|बास्केटबॉल|basketbal|koszykówka|basket|basketbol|บาสเกตบอล|bóng rổ
sports|swimming|natación|natation|nuoto|Schwimmen|水泳|수영|natação|游泳|плавание|سباحة|तैराकी|zwemmen|pływanie|simning|yüzme|ว่ายน้ำ|bơi lội
sports|running|correr|course à pied|corsa|Laufen|ランニング|달리기|corrida|跑步|бег|جري|दौड़ना|hardlopen|bieganie|löpning|koşu|วิ่ง|chạy bộ
sports|tennis|tenis|tennis|tennis|Tennis|テニス|테니스|tênis|网球|теннис|تنس|टेनिस|tennis|tenis|tennis|tenis|เทนนิส|quần vợt
sports|cycling|ciclismo|cyclisme|ciclismo|Radfahren|サイクリング|자전거 타기|ciclismo|骑自行车|велоспорт|ركوب الدراجات|साइकिल चलाना|wielrennen|kolarstwo|cykling|bisiklet sürme|ปั่นจักรยาน|đạp xe
sports|boxing|boxeo|boxe|pugilato|Boxen|ボクシング|복싱|boxe|拳击|бокс|ملاكمة|मुक्केबाज़ी|boksen|boks|boxning|boks|ชกมวย|quyền anh
sports|volleyball|voleibol|volley-ball|pallavolo|Volleyball|バレーボール|배구|vôlei|排球|волейбол|كرة الطائرة|वॉलीबॉल|volleybal|siatkówka|volleyboll|voleybol|วอลเลย์บอล|bóng chuyền
sports|team|equipo|équipe|squadra|Mannschaft|チーム|팀|equipe|队伍|команда|فريق|दल|team|drużyna|lag|takım|ทีม|đội
sports|ball|pelota|ballon|palla|Ball|ボール|공|bola|球|мяч|كرة|गेंद|bal|piłka|boll|top|ลูกบอล|quả bóng
school|book|libro|livre|libro|Buch|本|책|livro|书|книга|كتاب|किताब|boek|książka|bok|kitap|หนังสือ|sách
school|pen|bolígrafo|stylo|penna|Stift|ペン|펜|caneta|笔|ручка|قلم|कलम|pen|długopis|penna|kalem|ปากกา|bút
school|pencil|lápiz|crayon|matita|Bleistift|鉛筆|연필|lápis|铅笔|карандаш|قلم رصاص|पेंसिल|potlood|ołówek|blyertspenna|kurşun kalem|ดินสอ|bút chì
school|paper|papel|papier|carta|Papier|紙|종이|papel|纸|бумага|ورق|कागज़|papier|papier|papper|kâğıt|กระดาษ|giấy
school|student|estudiante|élève|studente|Schüler|学生|학생|estudante|学生|ученик|طالب|विद्यार्थी|leerling|uczeń|elev|öğrenci|นักเรียน|học sinh
school|classroom|aula|salle de classe|aula|Klassenzimmer|教室|교실|sala de aula|教室|класс|فصل دراسي|कक्षा|klaslokaal|sala lekcyjna|klassrum|derslik|ห้องเรียน|lớp học
school|homework|deberes|devoirs|compiti|Hausaufgaben|宿題|숙제|dever de casa|作业|домашнее задание|واجب منزلي|गृहकार्य|huiswerk|praca domowa|läxa|ödev|การบ้าน|bài tập về nhà
school|question|pregunta|question|domanda|Frage|質問|질문|pergunta|问题|вопрос|سؤال|सवाल|vraag|pytanie|fråga|soru|คำถาม|câu hỏi
school|answer|respuesta|réponse|risposta|Antwort|答え|답|resposta|答案|ответ|إجابة|जवाब|antwoord|odpowiedź|svar|cevap|คำตอบ|câu trả lời
school|dictionary|diccionario|dictionnaire|dizionario|Wörterbuch|辞書|사전|dicionário|词典|словарь|قاموس|शब्दकोश|woordenboek|słownik|ordbok|sözlük|พจนานุกรม|từ điển
work|doctor|médico|médecin|medico|Arzt|医師|의사|médico|医生|врач|طبيب|डॉक्टर|arts|lekarz|läkare|doktor|แพทย์|bác sĩ
work|teacher|profesor|enseignant|insegnante|Lehrer|教師|교사|professor|老师|учитель|معلم|शिक्षक|leraar|nauczyciel|lärare|öğretmen|ครู|giáo viên
work|engineer|ingeniero|ingénieur|ingegnere|Ingenieur|技術者|엔지니어|engenheiro|工程师|инженер|مهندس|इंजीनियर|ingenieur|inżynier|ingenjör|mühendis|วิศวกร|kỹ sư
work|cook|cocinero|cuisinier|cuoco|Koch|料理人|요리사|cozinheiro|厨师|повар|طباخ|रसोइया|kok|kucharz|kock|aşçı|พ่อครัว|đầu bếp
work|nurse|enfermero|infirmier|infermiere|Krankenpfleger|看護師|간호사|enfermeiro|护士|медбрат|ممرض|नर्स|verpleegkundige|pielęgniarz|sjuksköterska|hemşire|พยาบาล|y tá
work|driver|conductor|chauffeur|autista|Fahrer|運転手|운전기사|motorista|司机|водитель|سائق|चालक|chauffeur|kierowca|förare|şoför|คนขับรถ|tài xế
work|artist|artista|artiste|artista|Künstler|芸術家|예술가|artista|艺术家|художник|فنان|कलाकार|kunstenaar|artysta|konstnär|sanatçı|ศิลปิน|nghệ sĩ
work|farmer|agricultor|agriculteur|agricoltore|Landwirt|農家|농부|agricultor|农民|фермер|مزارع|किसान|boer|rolnik|bonde|çiftçi|เกษตรกร|nông dân
work|office|oficina|bureau|ufficio|Büro|事務所|사무실|escritório|办公室|офис|مكتب|कार्यालय|kantoor|biuro|kontor|ofis|สำนักงาน|văn phòng
work|meeting|reunión|réunion|riunione|Besprechung|会議|회의|reunião|会议|совещание|اجتماع|बैठक|vergadering|spotkanie|möte|toplantı|การประชุม|cuộc họp
time|today|hoy|aujourd’hui|oggi|heute|今日|오늘|hoje|今天|сегодня|اليوم|आज|vandaag|dzisiaj|idag|bugün|วันนี้|hôm nay
time|tomorrow|mañana|demain|domani|morgen|明日|내일|amanhã|明天|завтра|غدًا|आने वाला कल|morgen|jutro|imorgon|yarın|พรุ่งนี้|ngày mai
time|yesterday|ayer|hier|ieri|gestern|昨日|어제|ontem|昨天|вчера|أمس|बीता कल|gisteren|wczoraj|igår|dün|เมื่อวาน|hôm qua
time|hour|hora|heure|ora|Stunde|時間|시간|hora|小时|час|ساعة|घंटा|uur|godzina|timme|saat|ชั่วโมง|giờ
time|minute|minuto|minute|minuto|Minute|分|분|minuto|分钟|минута|دقيقة|मिनट|minuut|minuta|minut|dakika|นาที|phút
time|second|segundo|seconde|secondo|Sekunde|秒|초|segundo|秒|секунда|ثانية|सेकंड|seconde|sekunda|sekund|saniye|วินาที|giây
time|week|semana|semaine|settimana|Woche|週|주|semana|星期|неделя|أسبوع|सप्ताह|week|tydzień|vecka|hafta|สัปดาห์|tuần
time|year|año|année|anno|Jahr|年|년|ano|年|год|سنة|साल|jaar|rok|år|yıl|ปี|năm
time|morning|mañana|matin|mattina|Morgen|朝|아침|manhã|早晨|утро|صباح|सुबह|ochtend|rano|morgon|sabah|ตอนเช้า|buổi sáng
time|night|noche|nuit|notte|Nacht|夜|밤|noite|夜晚|ночь|ليل|रात|nacht|noc|natt|gece|กลางคืน|ban đêm
emotions|happy|feliz|heureux|felice|glücklich|嬉しい|행복하다|feliz|开心|счастливый|سعيد|खुश|blij|szczęśliwy|glad|mutlu|มีความสุข|vui
emotions|sad|triste|triste|triste|traurig|悲しい|슬프다|triste|难过|грустный|حزين|उदास|verdrietig|smutny|ledsen|üzgün|เศร้า|buồn
emotions|angry|enfadado|en colère|arrabbiato|wütend|怒っている|화나다|zangado|生气|сердитый|غاضب|गुस्सा|boos|zły|arg|kızgın|โกรธ|tức giận
emotions|afraid|asustado|effrayé|spaventato|ängstlich|怖い|무섭다|assustado|害怕|испуганный|خائف|डरा हुआ|bang|przestraszony|rädd|korkmuş|กลัว|sợ
emotions|tired|cansado|fatigué|stanco|müde|疲れた|피곤하다|cansado|累|уставший|متعب|थका हुआ|moe|zmęczony|trött|yorgun|เหนื่อย|mệt
emotions|calm|tranquilo|calme|calmo|ruhig|落ち着いた|차분하다|calmo|平静|спокойный|هادئ|शांत|kalm|spokojny|lugn|sakin|สงบ|bình tĩnh
emotions|surprised|sorprendido|surpris|sorpreso|überrascht|驚いた|놀라다|surpreso|惊讶|удивлённый|متفاجئ|हैरान|verrast|zaskoczony|förvånad|şaşırmış|ประหลาดใจ|ngạc nhiên
emotions|proud|orgulloso|fier|orgoglioso|stolz|誇らしい|자랑스럽다|orgulhoso|自豪|гордый|فخور|गर्वित|trots|dumny|stolt|gururlu|ภูมิใจ|tự hào
emotions|bored|aburrido|ennuyé|annoiato|gelangweilt|退屈|지루하다|entediado|无聊|скучающий|ضجر|ऊबा हुआ|verveeld|znudzony|uttråkad|sıkılmış|เบื่อ|chán
emotions|hope|esperanza|espoir|speranza|Hoffnung|希望|희망|esperança|希望|надежда|أمل|आशा|hoop|nadzieja|hopp|umut|ความหวัง|hy vọng
drinks|water|agua|eau|acqua|Wasser|水|물|água|水|вода|ماء|पानी|water|woda|vatten|su|น้ำ|nước
drinks|milk|leche|lait|latte|Milch|牛乳|우유|leite|牛奶|молоко|حليب|दूध|melk|mleko|mjölk|süt|นม|sữa
drinks|tea|té|thé|tè|Tee|お茶|차|chá|茶|чай|شاي|चाय|thee|herbata|te|çay|ชา|trà
drinks|coffee|café|café|caffè|Kaffee|コーヒー|커피|café|咖啡|кофе|قهوة|कॉफ़ी|koffie|kawa|kaffe|kahve|กาแฟ|cà phê
drinks|juice|jugo|jus|succo|Saft|ジュース|주스|suco|果汁|сок|عصير|रस|sap|sok|juice|meyve suyu|น้ำผลไม้|nước ép
drinks|lemonade|limonada|limonade|limonata|Limonade|レモネード|레모네이드|limonada|柠檬水|лимонад|ليمونادة|नींबू पानी|limonade|lemoniada|lemonad|limonata|น้ำมะนาว|nước chanh
drinks|hot chocolate|chocolate caliente|chocolat chaud|cioccolata calda|heiße Schokolade|ホットチョコレート|핫초코|chocolate quente|热巧克力|горячий шоколад|شوكولاتة ساخنة|गरम चॉकलेट|warme chocolademelk|gorąca czekolada|varm choklad|sıcak çikolata|ช็อกโกแลตร้อน|sô cô la nóng
drinks|sparkling water|agua con gas|eau gazeuse|acqua frizzante|Sprudelwasser|炭酸水|탄산수|água com gás|气泡水|газированная вода|مياه غازية|सोडा पानी|bruiswater|woda gazowana|kolsyrat vatten|maden suyu|น้ำโซดา|nước có ga
drinks|ice|hielo|glace|ghiaccio|Eis|氷|얼음|gelo|冰|лёд|ثلج|बर्फ़|ijs|lód|is|buz|น้ำแข็ง|đá
drinks|cup|taza|tasse|tazza|Tasse|カップ|컵|xícara|杯子|чашка|كوب|कप|kopje|filiżanka|kopp|fincan|ถ้วย|cốc
vegetables|carrot|zanahoria|carotte|carota|Karotte|人参|당근|cenoura|胡萝卜|морковь|جزر|गाजर|wortel|marchew|morot|havuç|แครอท|cà rốt
vegetables|potato|patata|pomme de terre|patata|Kartoffel|じゃがいも|감자|batata|土豆|картофель|بطاطس|आलू|aardappel|ziemniak|potatis|patates|มันฝรั่ง|khoai tây
vegetables|tomato|tomate|tomate|pomodoro|Tomate|トマト|토마토|tomate|西红柿|помидор|طماطم|टमाटर|tomaat|pomidor|tomat|domates|มะเขือเทศ|cà chua
vegetables|onion|cebolla|oignon|cipolla|Zwiebel|玉ねぎ|양파|cebola|洋葱|лук|بصل|प्याज़|ui|cebula|lök|soğan|หัวหอม|hành tây
vegetables|cucumber|pepino|concombre|cetriolo|Gurke|きゅうり|오이|pepino|黄瓜|огурец|خيار|खीरा|komkommer|ogórek|gurka|salatalık|แตงกวา|dưa chuột
vegetables|apple|manzana|pomme|mela|Apfel|りんご|사과|maçã|苹果|яблоко|تفاحة|सेब|appel|jabłko|äpple|elma|แอปเปิล|táo
vegetables|banana|plátano|banane|banana|Banane|バナナ|바나나|banana|香蕉|банан|موز|केला|banaan|banan|banan|muz|กล้วย|chuối
vegetables|orange|naranja|orange|arancia|Orange|オレンジ|오렌지|laranja|橙子|апельсин|برتقال|संतरा|sinaasappel|pomarańcza|apelsin|portakal|ส้ม|cam
vegetables|grape|uva|raisin|uva|Weintraube|ぶどう|포도|uva|葡萄|виноград|عنب|अंगूर|druif|winogrono|vindruva|üzüm|องุ่น|nho
vegetables|strawberry|fresa|fraise|fragola|Erdbeere|いちご|딸기|morango|草莓|клубника|فراولة|स्ट्रॉबेरी|aardbei|truskawka|jordgubbe|çilek|สตรอว์เบอร์รี|dâu tây
travel|airport|aeropuerto|aéroport|aeroporto|Flughafen|空港|공항|aeroporto|机场|аэропорт|مطار|हवाई अड्डा|luchthaven|lotnisko|flygplats|havalimanı|สนามบิน|sân bay
travel|train|tren|train|treno|Zug|電車|기차|trem|火车|поезд|قطار|रेलगाड़ी|trein|pociąg|tåg|tren|รถไฟ|tàu hỏa
travel|bus|autobús|bus|autobus|Bus|バス|버스|ônibus|公共汽车|автобус|حافلة|बस|bus|autobus|buss|otobüs|รถเมล์|xe buýt
travel|hotel|hotel|hôtel|albergo|Hotel|ホテル|호텔|hotel|酒店|гостиница|فندق|होटल|hotel|hotel|hotell|otel|โรงแรม|khách sạn
travel|ticket|billete|billet|biglietto|Fahrkarte|切符|표|bilhete|票|билет|تذكرة|टिकट|kaartje|bilet|biljett|bilet|ตั๋ว|vé
travel|passport|pasaporte|passeport|passaporto|Reisepass|パスポート|여권|passaporte|护照|паспорт|جواز سفر|पासपोर्ट|paspoort|paszport|pass|pasaport|หนังสือเดินทาง|hộ chiếu
travel|map|mapa|carte|mappa|Karte|地図|지도|mapa|地图|карта|خريطة|नक्शा|kaart|mapa|karta|harita|แผนที่|bản đồ
travel|suitcase|maleta|valise|valigia|Koffer|スーツケース|여행 가방|mala|行李箱|чемодан|حقيبة سفر|सूटकेस|koffer|walizka|resväska|bavul|กระเป๋าเดินทาง|va li
travel|station|estación|gare|stazione|Bahnhof|駅|역|estação|车站|станция|محطة|स्टेशन|station|stacja|station|istasyon|สถานี|nhà ga
travel|airplane|avión|avion|aereo|Flugzeug|飛行機|비행기|avião|飞机|самолёт|طائرة|विमान|vliegtuig|samolot|flygplan|uçak|เครื่องบิน|máy bay
technology|computer|computadora|ordinateur|computer|Computer|コンピューター|컴퓨터|computador|电脑|компьютер|حاسوب|कंप्यूटर|computer|komputer|dator|bilgisayar|คอมพิวเตอร์|máy tính
technology|phone|teléfono|téléphone|telefono|Telefon|電話|전화|telefone|电话|телефон|هاتف|फ़ोन|telefoon|telefon|telefon|telefon|โทรศัพท์|điện thoại
technology|screen|pantalla|écran|schermo|Bildschirm|画面|화면|tela|屏幕|экран|شاشة|स्क्रीन|scherm|ekran|skärm|ekran|หน้าจอ|màn hình
technology|keyboard|teclado|clavier|tastiera|Tastatur|キーボード|키보드|teclado|键盘|клавиатура|لوحة مفاتيح|कीबोर्ड|toetsenbord|klawiatura|tangentbord|klavye|แป้นพิมพ์|bàn phím
technology|mouse (computer)|ratón|souris|mouse|Maus|マウス|마우스|mouse|鼠标|мышь|فأرة|माउस|muis|mysz|mus|fare|เมาส์|chuột máy tính
technology|internet|internet|internet|internet|Internet|インターネット|인터넷|internet|互联网|интернет|إنترنت|इंटरनेट|internet|internet|internet|internet|อินเทอร์เน็ต|internet
technology|password|contraseña|mot de passe|password|Passwort|パスワード|비밀번호|senha|密码|пароль|كلمة مرور|पासवर्ड|wachtwoord|hasło|lösenord|şifre|รหัสผ่าน|mật khẩu
technology|camera|cámara|appareil photo|fotocamera|Kamera|カメラ|카메라|câmera|相机|камера|كاميرا|कैमरा|camera|aparat|kamera|kamera|กล้อง|máy ảnh
technology|battery|batería|batterie|batteria|Akku|電池|배터리|bateria|电池|батарея|بطارية|बैटरी|batterij|bateria|batteri|pil|แบตเตอรี่|pin
technology|file|archivo|fichier|file|Datei|ファイル|파일|arquivo|文件|файл|ملف|फ़ाइल|bestand|plik|fil|dosya|ไฟล์|tệp
animals|rabbit|conejo|lapin|coniglio|Kaninchen|うさぎ|토끼|coelho|兔子|кролик|أرنب|खरगोश|konijn|królik|kanin|tavşan|กระต่าย|thỏ
animals|elephant|elefante|éléphant|elefante|Elefant|象|코끼리|elefante|大象|слон|فيل|हाथी|olifant|słoń|elefant|fil|ช้าง|voi
animals|tiger|tigre|tigre|tigre|Tiger|虎|호랑이|tigre|老虎|тигр|نمر|बाघ|tijger|tygrys|tiger|kaplan|เสือ|hổ
animals|lion|león|lion|leone|Löwe|ライオン|사자|leão|狮子|лев|أسد|शेर|leeuw|lew|lejon|aslan|สิงโต|sư tử
animals|fox|zorro|renard|volpe|Fuchs|狐|여우|raposa|狐狸|лиса|ثعلب|लोमड़ी|vos|lis|räv|tilki|สุนัขจิ้งจอก|cáo
animals|butterfly|mariposa|papillon|farfalla|Schmetterling|蝶|나비|borboleta|蝴蝶|бабочка|فراشة|तितली|vlinder|motyl|fjäril|kelebek|ผีเสื้อ|bướm
animals|frog|rana|grenouille|rana|Frosch|カエル|개구리|sapo|青蛙|лягушка|ضفدع|मेंढक|kikker|żaba|groda|kurbağa|กบ|ếch
animals|duck|pato|canard|anatra|Ente|アヒル|오리|pato|鸭子|утка|بطة|बतख|eend|kaczka|anka|ördek|เป็ด|vịt
food|soup|sopa|soupe|zuppa|Suppe|スープ|수프|sopa|汤|суп|حساء|सूप|soep|zupa|soppa|çorba|ซุป|súp
food|salt|sal|sel|sale|Salz|塩|소금|sal|盐|соль|ملح|नमक|zout|sól|salt|tuz|เกลือ|muối
food|sugar|azúcar|sucre|zucchero|Zucker|砂糖|설탕|açúcar|糖|сахар|سكر|चीनी|suiker|cukier|socker|şeker|น้ำตาล|đường
food|butter|mantequilla|beurre|burro|Butter|バター|버터|manteiga|黄油|масло|زبدة|मक्खन|boter|masło|smör|tereyağı|เนย|bơ
food|noodles|fideos|nouilles|tagliatelle|Nudeln|麺|국수|macarrão|面条|лапша|معكرونة|नूडल्स|noedels|makaron|nudlar|erişte|บะหมี่|mì
food|cake|pastel|gâteau|torta|Kuchen|ケーキ|케이크|bolo|蛋糕|торт|كعكة|केक|taart|ciasto|tårta|pasta|เค้ก|bánh ngọt
food|honey|miel|miel|miele|Honig|蜂蜜|꿀|mel|蜂蜜|мёд|عسل|शहद|honing|miód|honung|bal|น้ำผึ้ง|mật ong
food|salad|ensalada|salade|insalata|Salat|サラダ|샐러드|salada|沙拉|салат|سلطة|सलाद|salade|sałatka|sallad|salata|สลัด|salad
colors|gold|dorado|doré|dorato|goldfarben|金色|금색|dourado|金色|золотой|ذهبي|सुनहरा|goudkleurig|złoty|guldfärgad|altın rengi|สีทอง|màu vàng kim
colors|silver|plateado|argenté|argentato|silberfarben|銀色|은색|prateado|银色|серебристый|فضي|चाँदी जैसा|zilverkleurig|srebrny|silverfärgad|gümüş rengi|สีเงิน|màu bạc
colors|turquoise|turquesa|turquoise|turchese|türkis|ターコイズ|청록색|turquesa|绿松石色|бирюзовый|فيروزي|फ़िरोज़ी|turkoois|turkusowy|turkos|turkuaz|สีฟ้าอมเขียว|màu ngọc lam
colors|beige|beige|beige|beige|Beige|ベージュ|베이지색|bege|米色|бежевый|بيج|बेज|beige|beżowy|beige|bej|สีเบจ|màu be
colors|navy blue|azul marino|bleu marine|blu navy|marineblau|紺色|남색|azul-marinho|藏蓝色|тёмно-синий|أزرق داكن|गहरा नीला|marineblauw|granatowy|marinblå|lacivert|สีน้ำเงินเข้ม|xanh navy
greetings|welcome|bienvenido|bienvenue|benvenuto|willkommen|ようこそ|환영합니다|bem-vindo|欢迎|добро пожаловать|أهلاً وسهلاً|स्वागत है|welkom|witamy|välkommen|hoş geldiniz|ยินดีต้อนรับ|chào mừng
greetings|good luck|buena suerte|bonne chance|buona fortuna|viel Glück|頑張って|행운을 빌어요|boa sorte|祝你好运|удачи|حظًا موفقًا|शुभकामनाएँ|veel succes|powodzenia|lycka till|bol şans|โชคดี|chúc may mắn
greetings|see you tomorrow|hasta mañana|à demain|a domani|bis morgen|また明日|내일 봐요|até amanhã|明天见|до завтра|إلى الغد|कल मिलते हैं|tot morgen|do jutra|vi ses imorgon|yarın görüşürüz|เจอกันพรุ่งนี้|hẹn gặp ngày mai
greetings|congratulations|felicidades|félicitations|congratulazioni|Glückwunsch|おめでとう|축하합니다|parabéns|恭喜|поздравляю|تهانينا|बधाई हो|gefeliciteerd|gratulacje|grattis|tebrikler|ยินดีด้วย|chúc mừng
greetings|I understand|entiendo|je comprends|capisco|ich verstehe|わかります|이해해요|entendo|我明白|я понимаю|أفهم|मैं समझता हूँ|ik begrijp het|rozumiem|jag förstår|anlıyorum|เข้าใจแล้ว|tôi hiểu
verbs|to eat|comer|manger|mangiare|essen|食べる|먹다|comer|吃|есть|أكل|खाना|eten|jeść|äta|yemek|กิน|ăn
verbs|to drink|beber|boire|bere|trinken|飲む|마시다|beber|喝|пить|شرب|पीना|drinken|pić|dricka|içmek|ดื่ม|uống
verbs|to sleep|dormir|dormir|dormire|schlafen|眠る|자다|dormir|睡觉|спать|نام|सोना|slapen|spać|sova|uyumak|นอน|ngủ
verbs|to go|ir|aller|andare|gehen|行く|가다|ir|去|идти|ذهب|जाना|gaan|iść|gå|gitmek|ไป|đi
verbs|to come|venir|venir|venire|kommen|来る|오다|vir|来|приходить|جاء|आना|komen|przychodzić|komma|gelmek|มา|đến
verbs|to read|leer|lire|leggere|lesen|読む|읽다|ler|读|читать|قرأ|पढ़ना|lezen|czytać|läsa|okumak|อ่าน|đọc
verbs|to write|escribir|écrire|scrivere|schreiben|書く|쓰다|escrever|写|писать|كتب|लिखना|schrijven|pisać|skriva|yazmak|เขียน|viết
verbs|to speak|hablar|parler|parlare|sprechen|話す|말하다|falar|说|говорить|تكلم|बोलना|spreken|mówić|tala|konuşmak|พูด|nói
verbs|to listen|escuchar|écouter|ascoltare|zuhören|聞く|듣다|escutar|听|слушать|استمع|सुनना|luisteren|słuchać|lyssna|dinlemek|ฟัง|nghe
verbs|to see|ver|voir|vedere|sehen|見る|보다|ver|看见|видеть|رأى|देखना|zien|widzieć|se|görmek|เห็น|thấy
verbs|to learn|aprender|apprendre|imparare|lernen|学ぶ|배우다|aprender|学习|учиться|تعلم|सीखना|leren|uczyć się|lära sig|öğrenmek|เรียนรู้|học
verbs|to understand|entender|comprendre|capire|verstehen|理解する|이해하다|entender|理解|понимать|فهم|समझना|begrijpen|rozumieć|förstå|anlamak|เข้าใจ|hiểu
verbs|to buy|comprar|acheter|comprare|kaufen|買う|사다|comprar|买|покупать|اشترى|खरीदना|kopen|kupować|köpa|satın almak|ซื้อ|mua
verbs|to sell|vender|vendre|vendere|verkaufen|売る|팔다|vender|卖|продавать|باع|बेचना|verkopen|sprzedawać|sälja|satmak|ขาย|bán
verbs|to open|abrir|ouvrir|aprire|öffnen|開ける|열다|abrir|打开|открывать|فتح|खोलना|openen|otwierać|öppna|açmak|เปิด|mở
verbs|to close|cerrar|fermer|chiudere|schließen|閉める|닫다|fechar|关闭|закрывать|أغلق|बंद करना|sluiten|zamykać|stänga|kapatmak|ปิด|đóng
verbs|to wait|esperar|attendre|aspettare|warten|待つ|기다리다|esperar|等待|ждать|انتظر|इंतज़ार करना|wachten|czekać|vänta|beklemek|รอ|đợi
verbs|to help|ayudar|aider|aiutare|helfen|助ける|돕다|ajudar|帮助|помогать|ساعد|मदद करना|helpen|pomagać|hjälpa|yardım etmek|ช่วย|giúp
verbs|to play|jugar|jouer|giocare|spielen|遊ぶ|놀다|brincar|玩|играть|لعب|खेलना|spelen|bawić się|leka|oynamak|เล่น|chơi
verbs|to walk|caminar|marcher|camminare|laufen|歩く|걷다|caminhar|走路|ходить пешком|مشى|पैदल चलना|wandelen|chodzić|promenera|yürümek|เดิน|đi bộ
verbs|to work|trabajar|travailler|lavorare|arbeiten|働く|일하다|trabalhar|工作|работать|عمل|काम करना|werken|pracować|arbeta|çalışmak|ทำงาน|làm việc
verbs|to cook|cocinar|cuisiner|cucinare|kochen|料理する|요리하다|cozinhar|做饭|готовить|طبخ|खाना बनाना|koken|gotować|laga mat|yemek pişirmek|ทำอาหาร|nấu ăn
verbs|to give|dar|donner|dare|geben|与える|주다|dar|给|давать|أعطى|देना|geven|dawać|ge|vermek|ให้|cho
verbs|to find|encontrar|trouver|trovare|finden|見つける|찾다|encontrar|找到|находить|وجد|ढूँढ़ना|vinden|znajdować|hitta|bulmak|หาเจอ|tìm thấy
verbs|to make|hacer|faire|fare|machen|作る|만들다|fazer|制作|делать|صنع|बनाना|maken|robić|göra|yapmak|ทำ|làm
adjectives|big|grande|grand|grande|groß|大きい|크다|grande|大|большой|كبير|बड़ा|groot|duży|stor|büyük|ใหญ่|lớn
adjectives|small|pequeño|petit|piccolo|klein|小さい|작다|pequeno|小|маленький|صغير|छोटा|klein|mały|liten|küçük|เล็ก|nhỏ
adjectives|new|nuevo|nouveau|nuovo|neu|新しい|새롭다|novo|新|новый|جديد|नया|nieuw|nowy|ny|yeni|ใหม่|mới
adjectives|old (object)|viejo|vieux|vecchio|alt|古い|오래되다|velho|旧|старый|قديم|पुराना|oud|stary|gammal|eski|เก่า|cũ
adjectives|hot|caliente|chaud|caldo|heiß|熱い|뜨겁다|quente|热|горячий|ساخن|गरम|heet|gorący|het|sıcak|ร้อน|nóng
adjectives|cold|frío|froid|freddo|kalt|冷たい|차갑다|frio|冷|холодный|بارد|ठंडा|koud|zimny|kall|soğuk|เย็น|lạnh
adjectives|easy|fácil|facile|facile|einfach|簡単|쉽다|fácil|容易|лёгкий|سهل|आसान|makkelijk|łatwy|lätt|kolay|ง่าย|dễ
adjectives|difficult|difícil|difficile|difficile|schwierig|難しい|어렵다|difícil|困难|трудный|صعب|मुश्किल|moeilijk|trudny|svår|zor|ยาก|khó
adjectives|fast|rápido|rapide|veloce|schnell|速い|빠르다|rápido|快|быстрый|سريع|तेज़|snel|szybki|snabb|hızlı|เร็ว|nhanh
adjectives|slow|lento|lent|lento|langsam|遅い|느리다|lento|慢|медленный|بطيء|धीमा|langzaam|wolny|långsam|yavaş|ช้า|chậm
adjectives|good|bueno|bon|buono|gut|良い|좋다|bom|好|хороший|جيد|अच्छा|goed|dobry|bra|iyi|ดี|tốt
adjectives|bad|malo|mauvais|cattivo|schlecht|悪い|나쁘다|ruim|坏|плохой|سيئ|बुरा|slecht|zły|dålig|kötü|แย่|xấu
adjectives|clean|limpio|propre|pulito|sauber|清潔|깨끗하다|limpo|干净|чистый|نظيف|साफ़|schoon|czysty|ren|temiz|สะอาด|sạch
adjectives|dirty|sucio|sale|sporco|schmutzig|汚い|더럽다|sujo|脏|грязный|متسخ|गंदा|vuil|brudny|smutsig|kirli|สกปรก|bẩn
adjectives|beautiful|hermoso|beau|bello|schön|美しい|아름답다|bonito|美丽|красивый|جميل|सुंदर|mooi|piękny|vacker|güzel|สวย|đẹp
adjectives|strong|fuerte|fort|forte|stark|強い|강하다|forte|强壮|сильный|قوي|मज़बूत|sterk|silny|stark|güçlü|แข็งแรง|mạnh
adjectives|weak|débil|faible|debole|schwach|弱い|약하다|fraco|虚弱|слабый|ضعيف|कमज़ोर|zwak|słaby|svag|zayıf|อ่อนแอ|yếu
adjectives|long|largo|long|lungo|lang|長い|길다|longo|长|длинный|طويل|लंबा|lang|długi|lång|uzun|ยาว|dài
adjectives|short (length)|corto|court|corto|kurz|短い|짧다|curto|短|короткий|قصير|छोटा|kort|krótki|kort|kısa|สั้น|ngắn
adjectives|heavy|pesado|lourd|pesante|schwer|重い|무겁다|pesado|重|тяжёлый|ثقيل|भारी|zwaar|ciężki|tung|ağır|หนัก|nặng
adjectives|light (weight)|ligero|léger|leggero|leicht|軽い|가볍다|leve|轻|лёгкий|خفيف|हल्का|licht|lekki|lätt|hafif|เบา|nhẹ
adjectives|full|lleno|plein|pieno|voll|満杯|가득하다|cheio|满|полный|ممتلئ|भरा हुआ|vol|pełny|full|dolu|เต็ม|đầy
adjectives|empty|vacío|vide|vuoto|leer|空っぽ|비어 있다|vazio|空|пустой|فارغ|खाली|leeg|pusty|tom|boş|ว่างเปล่า|trống
adjectives|near|cerca|proche|vicino|nah|近い|가깝다|perto|近|близкий|قريب|पास|dichtbij|bliski|nära|yakın|ใกล้|gần
adjectives|far|lejos|loin|lontano|fern|遠い|멀다|longe|远|далёкий|بعيد|दूर|ver|daleki|långt bort|uzak|ไกล|xa
family|older brother|hermano mayor|grand frère|fratello maggiore|älterer Bruder|兄|형|irmão mais velho|哥哥|старший брат|الأخ الأكبر|बड़ा भाई|oudere broer|starszy brat|storebror|ağabey|พี่ชาย|anh trai
family|older sister|hermana mayor|grande sœur|sorella maggiore|ältere Schwester|姉|누나|irmã mais velha|姐姐|старшая сестра|الأخت الكبرى|बड़ी बहन|oudere zus|starsza siostra|storasyster|abla|พี่สาว|chị gái
family|younger brother|hermano menor|petit frère|fratello minore|jüngerer Bruder|弟|남동생|irmão mais novo|弟弟|младший брат|الأخ الأصغر|छोटा भाई|jongere broer|młodszy brat|lillebror|erkek kardeş|น้องชาย|em trai
family|younger sister|hermana menor|petite sœur|sorella minore|jüngere Schwester|妹|여동생|irmã mais nova|妹妹|младшая сестра|الأخت الصغرى|छोटी बहन|jongere zus|młodsza siostra|lillasyster|kız kardeş|น้องสาว|em gái
body_parts|arm|brazo|bras|braccio|Arm|腕|팔|braço|手臂|рука|ذراع|बाँह|arm|ramię|arm|kol|แขน|cánh tay
body_parts|leg|pierna|jambe|gamba|Bein|脚|다리|perna|腿|нога|ساق|टाँग|been|noga|ben|bacak|ขา|chân
body_parts|shoulder|hombro|épaule|spalla|Schulter|肩|어깨|ombro|肩膀|плечо|كتف|कंधा|schouder|bark|axel|omuz|ไหล่|vai
body_parts|hair|pelo|cheveux|capelli|Haar|髪|머리카락|cabelo|头发|волосы|شعر|बाल|haar|włosy|hår|saç|ผม|tóc
body_parts|finger|dedo|doigt|dito|Finger|指|손가락|dedo|手指|палец|إصبع|उँगली|vinger|palec|finger|parmak|นิ้วมือ|ngón tay
weather|lightning|relámpago|éclair|fulmine|Blitz|稲妻|번개|relâmpago|闪电|молния|برق|बिजली|bliksem|błyskawica|blixt|şimşek|ฟ้าแลบ|tia chớp
weather|hail|granizo|grêle|grandine|Hagel|ひょう|우박|granizo|冰雹|град|بَرَد|ओले|hagel|grad|hagel|dolu|ลูกเห็บ|mưa đá
weather|humidity|humedad|humidité|umidità|Luftfeuchtigkeit|湿度|습도|umidade|湿度|влажность|رطوبة|आर्द्रता|luchtvochtigheid|wilgotność|luftfuktighet|nem|ความชื้น|độ ẩm
travel|taxi|taxi|taxi|taxi|Taxi|タクシー|택시|táxi|出租车|такси|سيارة أجرة|टैक्सी|taxi|taksówka|taxi|taksi|แท็กซี่|taxi
travel|bicycle|bicicleta|vélo|bicicletta|Fahrrad|自転車|자전거|bicicleta|自行车|велосипед|دراجة|साइकिल|fiets|rower|cykel|bisiklet|จักรยาน|xe đạp
travel|subway|metro|métro|metropolitana|U-Bahn|地下鉄|지하철|metrô|地铁|метро|مترو|मेट्रो|metro|metro|tunnelbana|metro|รถไฟใต้ดิน|tàu điện ngầm
animals|giraffe|jirafa|girafe|giraffa|Giraffe|キリン|기린|girafa|长颈鹿|жираф|زرافة|जिराफ़|giraf|żyrafa|giraff|zürafa|ยีราฟ|hươu cao cổ
animals|dolphin|delfín|dauphin|delfino|Delfin|イルカ|돌고래|golfinho|海豚|дельфин|دلفين|डॉल्फ़िन|dolfijn|delfin|delfin|yunus|โลมา|cá heo
animals|turtle|tortuga|tortue|tartaruga|Schildkröte|カメ|거북이|tartaruga|乌龟|черепаха|سلحفاة|कछुआ|schildpad|żółw|sköldpadda|kaplumbağa|เต่า|rùa
`.trim().split('\n');
