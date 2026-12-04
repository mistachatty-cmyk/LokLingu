export type SceneKind = 'cafe' | 'station' | 'market' | 'bakery' | 'ramen' | 'gallery' | 'bookshop' | 'tram';
export interface DialogueTurn {
  line: string;
  meaning: string;
  goal: string;
  answer: string;
  translation: string;
  choices: string[];
  reply: string;
  tip: string;
  alternates?: string[];
}
export interface Adventure {
  id: string; title: string; place: string; language: string; lang: string;
  scene: SceneKind; npc: string; description: string; turns: DialogueTurn[];
}
export const ADVENTURES: Adventure[] = [
  { id: 'cafe-es', title: 'A little espresso', place: 'Sevilla · Café', lang: 'es', language: 'Spanish', scene: 'cafe', npc: 'Lola', description: 'Order a drink and finish the visit politely.', turns: [
    {line:'¡Buenos días!', meaning:'Good morning!', goal:'Greet the barista back.', answer:'Buenos días', translation:'Good morning', choices:['Buenas noches','Hasta luego'], reply:'¡Bienvenido!', tip:'Buenos días is the usual morning greeting.'},
    {line:'¿Qué desea tomar?', meaning:'What would you like to drink?', goal:'Order a coffee politely.', answer:'Un café, por favor', translation:'A coffee, please', choices:['Una mesa, por favor','La cuenta, por favor'], reply:'¡Ahora mismo!', tip:'Por favor makes a request polite.'},
    {line:'Aquí tiene su café.', meaning:'Here is your coffee.', goal:'Thank Lola.', answer:'Muchas gracias', alternates:['Muchísimas gracias'], translation:'Thank you very much', choices:['No entiendo','Lo siento'], reply:'¡De nada!', tip:'Muchas gracias expresses warm thanks.'},
  ]},
  { id: 'station-es', title: 'Next stop', place: 'Madrid · Station', lang: 'es', language: 'Spanish', scene: 'station', npc: 'Mateo', description: 'Get a ticket and find the right platform.', turns: [
    {line:'Hola, ¿adónde va?', meaning:'Hello, where are you going?', goal:'Say you are going to Toledo.', answer:'Voy a Toledo', translation:'I am going to Toledo', choices:['Soy de Toledo','¿Dónde está Toledo?'], reply:'Perfecto.', tip:'Voy a means I am going to.'},
    {line:'¿Qué necesita?', meaning:'What do you need?', goal:'Request a ticket.', answer:'Un billete, por favor', translation:'A ticket, please', choices:['Un café, por favor','Un mapa, por favor'], reply:'Aquí tiene.', tip:'In Spain, billete is commonly used for a transport ticket.'},
    {line:'¿Algo más?', meaning:'Anything else?', goal:'Ask where platform two is.', answer:'¿Dónde está el andén dos?', translation:'Where is platform two?', choices:['¿Cuánto cuesta?','¿Qué hora es?'], reply:'Está allí.', tip:'¿Dónde está...? asks where something is.'},
  ]},
  { id: 'market-es', title: 'Market morning', place: 'Valencia · Mercado', lang: 'es', language: 'Spanish', scene: 'market', npc: 'Inés', description: 'Shop for fresh fruit and ask a price.', turns: [
    {line:'¡Hola! ¿Qué busca?', meaning:'Hello! What are you looking for?', goal:'Ask for two apples.', answer:'Dos manzanas, por favor', translation:'Two apples, please', choices:['Dos naranjas, por favor','Una manzana, por favor'], reply:'¡Claro!', tip:'Dos means two; manzanas means apples.'},
    {line:'¿Algo más?', meaning:'Anything else?', goal:'Ask how much they cost.', answer:'¿Cuánto cuestan?', translation:'How much do they cost?', choices:['¿Dónde están?','¿Cómo se llaman?'], reply:'Dos euros.', tip:'Cuestan is plural, for more than one item.'},
    {line:'Aquí tiene.', meaning:'Here you go.', goal:'Say thank you and goodbye.', answer:'Gracias, adiós', translation:'Thank you, goodbye', choices:['Hola, buenos días','Sí, por favor'], reply:'¡Hasta pronto!', tip:'Adiós is goodbye.'},
  ]},
  { id: 'bakery-fr', title: 'The golden baguette', place: 'Lyon · Boulangerie', lang: 'fr', language: 'French', scene: 'bakery', npc: 'Camille', description: 'Visit a neighborhood bakery.', turns: [
    {line:'Bonjour !', meaning:'Hello!', goal:'Greet Camille politely.', answer:'Bonjour', translation:'Hello', choices:['Bonsoir','Au revoir'], reply:'Bienvenue !', tip:'Bonjour is a common daytime greeting.'},
    {line:'Vous désirez ?', meaning:'What would you like?', goal:'Ask for a baguette.', answer:'Une baguette, s’il vous plaît', translation:'A baguette, please', choices:['Un croissant, s’il vous plaît','Un café, s’il vous plaît'], reply:'Très bien !', tip:'Une is the feminine indefinite article.'},
    {line:'Voilà votre baguette.', meaning:'Here is your baguette.', goal:'Thank Camille warmly.', answer:'Merci beaucoup', alternates:['Merci mille fois'], translation:'Thank you very much', choices:['Pardon','À demain'], reply:'Bonne journée !', tip:'Beaucoup means a lot.'},
  ]},
  { id: 'ramen-ja', title: 'Lantern ramen', place: 'Tokyo · Ramen shop', lang: 'ja', language: 'Japanese', scene: 'ramen', npc: 'Aki', description: 'Visit a tiny ramen shop beneath the lanterns.', turns: [
    {line:'いらっしゃいませ！', meaning:'Welcome! (shop greeting)', goal:'Greet the shopkeeper.', answer:'こんにちは', translation:'Hello', choices:['おやすみなさい','さようなら'], reply:'どうぞ！', tip:'こんにちは (konnichiwa) is a daytime greeting.'},
    {line:'ご注文は？', meaning:'What is your order?', goal:'Ask for ramen.', answer:'ラーメンをお願いします', translation:'Ramen, please', choices:['水をお願いします','お茶をお願いします'], reply:'はい、どうぞ。', tip:'お願いします (onegaishimasu) makes a polite request.'},
    {line:'お待たせしました。', meaning:'Thank you for waiting.', goal:'Say thank you politely.', answer:'ありがとうございます', translation:'Thank you very much', choices:['おはようございます','すみません'], reply:'ごゆっくり！', tip:'ありがとうございます is a polite thank you.'},
  ]},

  {id:'gallery-fr', title:'An afternoon of art', place:'Paris · Art gallery', lang:'fr', language:'French', scene:'gallery', npc:'Noémie', description:'Explore paintings and ask a gallery guide for help.', turns:[
    {line:'Bonjour, bienvenue !',meaning:'Hello, welcome!',goal:'Greet the gallery guide.',answer:'Bonjour',translation:'Hello',choices:['Au revoir','Bonne nuit'],reply:'Entrez !',tip:'Bonjour is appropriate in daytime.'},
    {line:'Vous cherchez une salle ?',meaning:'Are you looking for a room?',goal:'Ask where the exhibition is.',answer:'Où est l’exposition ?',translation:'Where is the exhibition?',choices:['Où est la gare ?','Quel âge avez-vous ?'],reply:'Par ici.',tip:'Où est…? asks where something is.'},
    {line:'Bonne visite !',meaning:'Enjoy your visit!',goal:'Thank the guide.',answer:'Merci beaucoup',translation:'Thank you very much',choices:['Bonsoir','Non, merci'],reply:'Avec plaisir !',tip:'Avec plaisir means with pleasure.'}
  ]},
  {id:'bookshop-ja', title:'Between the pages', place:'Kyoto · Bookshop', lang:'ja', language:'Japanese', scene:'bookshop', npc:'Haru', description:'Find a book, ask questions and make a purchase.', turns:[
    {line:'こんにちは！',meaning:'Hello!',goal:'Greet Haru.',answer:'こんにちは',translation:'Hello',choices:['おやすみなさい','さようなら'],reply:'いらっしゃいませ！',tip:'こんにちは is a daytime greeting.'},
    {line:'何をお探しですか？',meaning:'What are you looking for?',goal:'Say you are looking for a book.',answer:'本を探しています',translation:'I am looking for a book',choices:['水をお願いします','駅はどこですか'],reply:'こちらです。',tip:'本 (ほん) means book.'},
    {line:'ありがとうございます。',meaning:'Thank you very much.',goal:'Politely say thank you.',answer:'ありがとうございます',translation:'Thank you very much',choices:['おはようございます','いいえ'],reply:'またどうぞ。',tip:'ありがとうございます is a polite expression of gratitude.'}
  ]},
  {id:'tram-es', title:'A ride through town', place:'Barcelona · Tram stop', lang:'es', language:'Spanish', scene:'tram', npc:'Núria', description:'Ask for directions and navigate a city journey.', turns:[
    {line:'¡Hola! ¿Necesita ayuda?',meaning:'Hello! Do you need help?',goal:'Say yes, please.',answer:'Sí, por favor',translation:'Yes, please',choices:['No, gracias','Buenas noches'],reply:'Dígame.',tip:'Sí with an accent means yes.'},
    {line:'¿Adónde quiere ir?',meaning:'Where do you want to go?',goal:'Say you are going to the city center.',answer:'Voy al centro',translation:'I am going to the city center',choices:['Voy al mercado','Soy de aquí'],reply:'Muy bien.',tip:'Al is the contraction of a + el.'},
    {line:'¡Buen viaje!',meaning:'Have a good trip!',goal:'Thank Núria.',answer:'Muchas gracias',translation:'Thank you very much',choices:['No entiendo','Lo siento'],reply:'¡De nada!',tip:'De nada is a reply to thanks.'}
  ]},
];
