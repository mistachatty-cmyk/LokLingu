// Everyday weather, clothing, drinks, feelings and sport. Editorial draft.
export const VOCAB_ROWS_09 = `
family|uncle|tío|oncle|zio|Onkel|おじ|삼촌|tio|叔叔|дядя|عمّ|चाचा|oom|wujek|farbror|amca|ลุง|chú
family|aunt|tía|tante|zia|Tante|おば|이모|tia|阿姨|тётя|خالة|मौसी|tante|ciocia|moster|teyze|ป้า|dì
family|male cousin|primo|cousin|cugino|Cousin|男性のいとこ|남자 사촌|primo|男性表亲|двоюродный брат|ابن العم|चचेरा भाई|neef|kuzyn|kusin (man)|erkek kuzen|ลูกพี่ลูกน้องชาย|anh em họ nam
family|female cousin|prima|cousine|cugina|Cousine|女性のいとこ|여자 사촌|prima|女性表亲|двоюродная сестра|بنت العم|चचेरी बहन|nicht|kuzynka|kusin (kvinna)|kız kuzen|ลูกพี่ลูกน้องหญิง|chị em họ nữ
family|great-grandfather|bisabuelo|arrière-grand-père|bisnonno|Urgroßvater|曽祖父|증조할아버지|bisavô|曾祖父|прадед|جدّ أكبر|परदादा|overgrootvader|pradziadek|gammelfarfar|büyük dede|ปู่ทวด|cụ ông
family|great-grandmother|bisabuela|arrière-grand-mère|bisnonna|Urgroßmutter|曽祖母|증조할머니|bisavó|曾祖母|прабабушка|جدّة كبرى|परदादी|overgrootmoeder|prababcia|gammelfarmor|büyük nine|ย่าทวด|cụ bà
family|father-in-law|suegro|beau-père|suocero|Schwiegervater|義父|시아버지|sogro|公公|тесть|حمو|ससुर|schoonvader|teść|svärfar|kayınpeder|พ่อตา|bố chồng
family|mother-in-law|suegra|belle-mère|suocera|Schwiegermutter|義母|시어머니|sogra|婆婆|тёща|حماة|सास|schoonmoeder|teściowa|svärmor|kayınvalide|แม่ยาย|mẹ chồng
weather|air pressure|presión atmosférica|pression atmosphérique|pressione atmosferica|Luftdruck|気圧|기압|pressão atmosférica|气压|атмосферное давление|الضغط الجوي|वायुदाब|luchtdruk|ciśnienie atmosferyczne|lufttryck|hava basıncı|ความกดอากาศ|áp suất khí quyển
weather|gust of wind|ráfaga de viento|rafale de vent|raffica di vento|Windböe|突風|돌풍|rajada de vento|阵风|порыв ветра|هبة ريح|हवा का झोंका|windvlaag|poryw wiatru|vindby|rüzgâr hamlesi|ลมกระโชก|cơn gió giật
weather|hurricane|huracán|ouragan|uragano|Hurrikan|ハリケーン|허리케인|furacão|飓风|ураган|إعصار مداري|हरिकेन|orkaan|huragan|orkan|kasırga|พายุเฮอริเคน|bão cuồng phong
weather|typhoon|tifón|typhon|tifone|Taifun|台風|태풍|tufão|台风|тайфун|إعصار تايفون|टाइफून|tyfoon|tajfun|tyfon|tayfun|พายุไต้ฝุ่น|bão nhiệt đới mạnh
weather|sleet|aguanieve|neige fondue|nevischio|Schneeregen|みぞれ|진눈깨비|chuva com neve|雨夹雪|мокрый снег|مطر ممزوج بالثلج|बर्फ़ मिली बारिश|natte sneeuw|deszcz ze śniegiem|snöblandat regn|sulu kar|ฝนปนหิมะ|mưa tuyết
weather|black ice|hielo negro|verglas|ghiaccio invisibile|Glatteis|ブラックアイスバーン|블랙아이스|gelo invisível|黑冰|гололедица|جليد أسود|काली बर्फ़|ijzel|gołoledź|svartis|gizli buzlanma|น้ำแข็งดำ|băng đen
weather|overcast sky|cielo cubierto|ciel couvert|cielo coperto|bedeckter Himmel|曇り空|흐린 하늘|céu encoberto|阴天|пасмурное небо|سماء ملبدة بالغيوم|बादलों से घिरा आसमान|bewolkte lucht|zachmurzone niebo|mulen himmel|kapalı hava|ท้องฟ้าครึ้ม|bầu trời u ám
weather|sunrise|amanecer|lever du soleil|alba|Sonnenaufgang|日の出|일출|nascer do sol|日出|восход солнца|شروق الشمس|सूर्योदय|zonsopgang|wschód słońca|soluppgång|gün doğumu|พระอาทิตย์ขึ้น|bình minh
weather|sunset|puesta de sol|coucher du soleil|tramonto|Sonnenuntergang|日の入り|일몰|pôr do sol|日落|закат|غروب الشمس|सूर्यास्त|zonsondergang|zachód słońca|solnedgång|gün batımı|พระอาทิตย์ตก|hoàng hôn
weather|puddle|charco|flaque d'eau|pozzanghera|Pfütze|水たまり|물웅덩이|poça|水坑|лужа|بركة ماء|पानी का गड्ढा|plas|kałuża|vattenpöl|su birikintisi|แอ่งน้ำ|vũng nước
weather|icicle|carámbano|stalactite de glace|ghiacciolo|Eiszapfen|つらら|고드름|pingente de gelo|冰柱|сосулька|جليد متدلٍّ|लटकती बर्फ़|ijspegel|sopel lodu|istapp|buz sarkıtı|แท่งน้ำแข็งย้อย|cột băng
weather|sunburn|quemadura solar|coup de soleil|scottatura solare|Sonnenbrand|日焼けによるやけど|햇볕 화상|queimadura solar|晒伤|солнечный ожог|حروق الشمس|धूप से जलना|zonnebrand|oparzenie słoneczne|solbränna|güneş yanığı|ผิวไหม้แดด|cháy nắng
clothing|vest (sleeveless)|chaleco|gilet sans manches|gilet|Weste|ベスト|조끼|colete|背心|жилет|سترة بلا أكمام|बिना बाँहों की जैकेट|vest zonder mouwen|kamizelka|väst|yelek|เสื้อกั๊ก|áo ghi lê
clothing|blouse|blusa|chemisier|camicetta|Bluse|ブラウス|블라우스|blusa|女式衬衫|блузка|بلوزة|ब्लाउज़|blouse|bluzka|blus|bluz|เสื้อเบลาส์|áo kiểu nữ
clothing|cardigan|cárdigan|cardigan|cardigan|Strickjacke|カーディガン|카디건|cardigã|开襟毛衣|кардиган|سترة صوفية مفتوحة|कार्डिगन|vest|kardigan|kofta|hırka|เสื้อคาร์ดิแกน|áo len cài khuy
clothing|suit|traje|costume|abito da uomo|Anzug|スーツ|정장|terno|西装|костюм|بدلة|सूट|pak|garnitur|kostym|takım elbise|ชุดสูท|bộ vest
clothing|sneakers|zapatillas deportivas|baskets|scarpe da ginnastica|Turnschuhe|スニーカー|운동화|tênis|运动鞋|кроссовки|حذاء رياضي|स्पोर्ट्स जूते|sneakers|buty sportowe|gympaskor|spor ayakkabı|รองเท้าผ้าใบ|giày thể thao
clothing|slippers|pantuflas|chaussons|pantofole|Hausschuhe|スリッパ|슬리퍼|chinelos de quarto|拖鞋|тапочки|نعال منزلية|घर की चप्पल|pantoffels|kapcie|tofflor|ev terliği|รองเท้าใส่ในบ้าน|dép đi trong nhà
clothing|shoelace|cordón de zapato|lacet|laccio|Schnürsenkel|靴ひも|신발 끈|cadarço|鞋带|шнурок|رباط الحذاء|जूते का फीता|schoenveter|sznurowadło|skosnöre|ayakkabı bağı|เชือกรองเท้า|dây giày
clothing|wallet|cartera|portefeuille|portafoglio|Geldbörse|財布|지갑|carteira|钱包|кошелёк|محفظة نقود|बटुआ|portemonnee|portfel|plånbok|cüzdan|กระเป๋าสตางค์|ví tiền
clothing|bracelet|pulsera|bracelet|braccialetto|Armband|ブレスレット|팔찌|pulseira|手链|браслет|سوار|कंगन|armband|bransoletka|armband|bileklik|สร้อยข้อมือ|vòng tay
clothing|ring (jewelry)|anillo|bague|anello|Ring|指輪|반지|anel|戒指|кольцо|خاتم|अंगूठी|ring|pierścionek|ring|yüzük|แหวน|nhẫn
clothing|wristwatch|reloj de pulsera|montre-bracelet|orologio da polso|Armbanduhr|腕時計|손목시계|relógio de pulso|手表|наручные часы|ساعة يد|कलाई घड़ी|polshorloge|zegarek na rękę|armbandsur|kol saati|นาฬิกาข้อมือ|đồng hồ đeo tay
clothing|hair clip|pinza para el pelo|barrette|fermaglio per capelli|Haarspange|ヘアクリップ|머리핀|presilha de cabelo|发夹|заколка|مشبك شعر|हेयर क्लिप|haarclip|spinka do włosów|hårspänne|saç tokası|กิ๊บติดผม|kẹp tóc
drinks|decaffeinated coffee|café descafeinado|café décaféiné|caffè decaffeinato|entkoffeinierter Kaffee|カフェインレスコーヒー|디카페인 커피|café descafeinado|低咖啡因咖啡|кофе без кофеина|قهوة منزوعة الكافيين|कैफ़ीन रहित कॉफ़ी|cafeïnevrije koffie|kawa bezkofeinowa|koffeinfritt kaffe|kafeinsiz kahve|กาแฟสกัดคาเฟอีน|cà phê khử caffeine
drinks|cappuccino|capuchino|cappuccino|cappuccino|Cappuccino|カプチーノ|카푸치노|cappuccino|卡布奇诺|капучино|كابتشينو|कैपुचीनो|cappuccino|cappuccino|cappuccino|kapuçino|คาปูชิโน|cà phê cappuccino
drinks|latte|café con leche estilo latte|café latte|caffellatte|Caffè Latte|カフェラテ|카페라테|café latte|拿铁咖啡|латте|لاتيه|लाटे|caffè latte|latte|caffè latte|latte|ลาเต้|cà phê latte
drinks|matcha|té matcha|thé matcha|tè matcha|Matcha|抹茶|말차|chá matcha|抹茶|матча|ماتشا|माचा चाय|matcha|matcha|matcha|matcha çayı|มัทฉะ|trà matcha
drinks|mint tea|té de menta|thé à la menthe|tè alla menta|Minztee|ミントティー|민트차|chá de hortelã|薄荷茶|мятный чай|شاي بالنعناع|पुदीने की चाय|muntthee|herbata miętowa|myntate|nane çayı|ชามินต์|trà bạc hà
drinks|chamomile tea|infusión de manzanilla|tisane de camomille|camomilla|Kamillentee|カモミールティー|캐모마일차|chá de camomila|洋甘菊茶|ромашковый чай|شاي البابونج|कैमोमाइल चाय|kamille thee|herbata rumiankowa|kamomillte|papatya çayı|ชาคาโมมายล์|trà hoa cúc
drinks|almond milk|leche de almendras|lait d'amande|latte di mandorla|Mandelmilch|アーモンドミルク|아몬드 우유|leite de amêndoas|杏仁奶|миндальное молоко|حليب اللوز|बादाम का दूध|amandelmelk|mleko migdałowe|mandelmjölk|badem sütü|นมอัลมอนด์|sữa hạnh nhân
drinks|tomato juice|jugo de tomate|jus de tomate|succo di pomodoro|Tomatensaft|トマトジュース|토마토 주스|suco de tomate|番茄汁|томатный сок|عصير الطماطم|टमाटर का रस|tomatensap|sok pomidorowy|tomatjuice|domates suyu|น้ำมะเขือเทศ|nước ép cà chua
drinks|carrot juice|jugo de zanahoria|jus de carotte|succo di carota|Karottensaft|にんじんジュース|당근 주스|suco de cenoura|胡萝卜汁|морковный сок|عصير الجزر|गाजर का रस|wortelsap|sok marchwiowy|morotsjuice|havuç suyu|น้ำแครอท|nước ép cà rốt
drinks|mango juice|jugo de mango|jus de mangue|succo di mango|Mangosaft|マンゴージュース|망고 주스|suco de manga|芒果汁|манговый сок|عصير المانجو|आम का रस|mangosap|sok z mango|mangojuice|mango suyu|น้ำมะม่วง|nước ép xoài
drinks|pitcher (jug)|jarra|carafe|brocca|Krug|ピッチャー|물병|jarra|水壶|кувшин|إبريق|जग|kan|dzbanek|kanna|sürahi|เหยือก|bình đựng nước
drinks|mug|taza grande|mug|tazza grande|Becher|マグカップ|머그잔|caneca|马克杯|кружка|كوب بمقبض|मग|mok|kubek|mugg|kupa|แก้วมัค|cốc có quai
emotions|delighted|encantado|ravi|felicissimo|hocherfreut|大喜び|매우 기쁜|encantado|欣喜|в восторге|مسرور جدًا|बहुत प्रसन्न|verheugd|zachwycony|förtjust|çok memnun|ดีใจมาก|vui sướng
emotions|enthusiastic|entusiasmado|enthousiaste|entusiasta|begeistert|熱心な|열정적인|entusiasmado|热情的|восторженный|متحمس|उत्साही|enthousiast|entuzjastyczny|entusiastisk|hevesli|กระตือรือร้น|nhiệt tình
emotions|disgusted|asqueado|dégoûté|disgustato|angewidert|嫌悪感を抱いている|역겨워하는|com nojo|厌恶|испытывающий отвращение|مشمئز|घृणा महसूस करना|walgen van|zniesmaczony|äcklad|iğrenmiş|ขยะแขยง|ghê tởm
emotions|hurt (emotionally)|herido emocionalmente|blessé moralement|ferito emotivamente|innerlich verletzt|心が傷ついた|마음이 상한|magoado|心里受伤|душевно раненый|مجروح المشاعر|आहत|gekwetst|zraniony emocjonalnie|sårad|incinmiş|เจ็บใจ|tổn thương
emotions|resentful|resentido|plein de ressentiment|risentito|nachtragend|恨みを抱いた|원망하는|ressentido|心怀怨恨|обиженный|حاقد|रंजिश भरा|wrokkig|rozżalony|förbittrad|içerlemiş|ขุ่นเคือง|oán giận
emotions|determined|decidido|déterminé|determinato|entschlossen|決意した|결심한|determinado|下定决心|решительный|مصمّم|दृढ़ निश्चयी|vastberaden|zdecydowany|beslutsam|kararlı|มุ่งมั่น|quyết tâm
emotions|optimistic|optimista|optimiste|ottimista|optimistisch|楽観的|낙관적인|otimista|乐观|оптимистичный|متفائل|आशावादी|optimistisch|optymistyczny|optimistisk|iyimser|มองโลกในแง่ดี|lạc quan
emotions|pessimistic|pesimista|pessimiste|pessimista|pessimistisch|悲観的|비관적인|pessimista|悲观|пессимистичный|متشائم|निराशावादी|pessimistisch|pesymistyczny|pessimistisk|kötümser|มองโลกในแง่ร้าย|bi quan
emotions|sympathetic|comprensivo|compatissant|comprensivo|mitfühlend|思いやりのある|공감하는|compreensivo|有同情心|сочувствующий|متعاطف|सहानुभूतिपूर्ण|meelevend|współczujący|medkännande|anlayışlı|เห็นอกเห็นใจ|biết cảm thông
emotions|affectionate|cariñoso|affectueux|affettuoso|liebevoll|愛情深い|다정한|carinhoso|亲昵|ласковый|حنون|स्नेही|aanhankelijk|czuły|kärleksfull|şefkatli|เปี่ยมด้วยความรัก|trìu mến
emotions|shy|tímido|timide|timido|schüchtern|恥ずかしがり屋|수줍은|tímido|害羞|застенчивый|خجول|शर्मीला|verlegen|nieśmiały|blyg|utangaç|ขี้อาย|nhút nhát
emotions|restless|inquieto|agité|irrequieto|unruhig|落ち着かない|안절부절못하는|inquieto|坐立不安|беспокойный|قلق لا يهدأ|बेचैन|rusteloos|niespokojny|rastlös|huzursuz|กระสับกระส่าย|bồn chồn
sports|track and field|atletismo|athlétisme|atletica leggera|Leichtathletik|陸上競技|육상|atletismo|田径|лёгкая атлетика|ألعاب القوى|एथलेटिक्स|atletiek|lekkoatletyka|friidrott|atletizm|กรีฑา|điền kinh
sports|weightlifting|levantamiento de pesas|haltérophilie|sollevamento pesi|Gewichtheben|重量挙げ|역도|levantamento de peso|举重|тяжёлая атлетика|رفع الأثقال|भारोत्तोलन|gewichtheffen|podnoszenie ciężarów|tyngdlyftning|halter|ยกน้ำหนัก|cử tạ
sports|rowing boat|bote de remos|bateau à rames|barca a remi|Ruderboot|手こぎボート|노 젓는 배|barco a remo|划艇|вёсельная лодка|قارب تجديف|चप्पू वाली नाव|roeiboot|łódź wiosłowa|roddbåt|kürekli tekne|เรือพาย|thuyền chèo
sports|hiking|senderismo|randonnée|escursionismo|Wandern|ハイキング|하이킹|caminhada|徒步旅行|пеший туризм|المشي لمسافات طويلة|पैदल सैर|wandelen|piesze wędrówki|vandring|doğa yürüyüşü|เดินป่า|đi bộ đường dài
sports|climbing|escalada|escalade|arrampicata|Klettern|クライミング|등반|escalada|攀岩|скалолазание|تسلق الصخور|चट्टान चढ़ाई|klimmen|wspinaczka|klättring|tırmanış|ปีนผา|leo núi
sports|snowboarding|snowboard|snowboard|snowboard|Snowboarden|スノーボード|스노보드|snowboard|单板滑雪|сноубординг|التزلج على لوح الثلج|स्नोबोर्डिंग|snowboarden|snowboarding|snowboardåkning|snowboard|สโนว์บอร์ด|trượt ván tuyết
sports|cricket|críquet|cricket|cricket|Cricket|クリケット|크리켓|críquete|板球|крикет|الكريكيت|क्रिकेट|cricket|krykiet|cricket|kriket|คริกเก็ต|bóng gậy
sports|rugby|rugby|rugby|rugby|Rugby|ラグビー|럭비|rúgbi|橄榄球|регби|الرغبي|रग्बी|rugby|rugby|rugby|ragbi|รักบี้|bóng bầu dục
sports|skateboarding|monopatinaje|skateboard|skateboard|Skateboardfahren|スケートボード|스케이트보드|skate|滑板运动|скейтбординг|التزلج على اللوح|स्केटबोर्डिंग|skateboarden|jazda na deskorolce|skateboardåkning|kaykay|สเก็ตบอร์ด|trượt ván
sports|helmet|casco|casque|casco|Helm|ヘルメット|헬멧|capacete|头盔|шлем|خوذة|हेलमेट|helm|kask|hjälm|kask|หมวกกันน็อก|mũ bảo hiểm
sports|tennis racket|raqueta de tenis|raquette de tennis|racchetta da tennis|Tennisschläger|テニスラケット|테니스 라켓|raquete de tênis|网球拍|теннисная ракетка|مضرب تنس|टेनिस रैकेट|tennisracket|rakieta tenisowa|tennisracket|tenis raketi|ไม้เทนนิส|vợt quần vợt
sports|finish line|línea de meta|ligne d'arrivée|traguardo|Ziellinie|ゴールライン|결승선|linha de chegada|终点线|финишная черта|خط النهاية|समापन रेखा|finishlijn|linia mety|mållinje|bitiş çizgisi|เส้นชัย|vạch đích
`.trim().split('\n');
