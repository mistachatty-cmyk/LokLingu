import type { Adventure, DialogueTurn } from './adventures';

export interface WorldPath {
  id: string;
  title: string;
  description: string;
  souvenir: string;
  icon: 'cup' | 'ticket' | 'fruit' | 'bread' | 'bowl' | 'postcard' | 'sign' | 'art' | 'book';
  ending: string;
  turn: DialogueTurn;
}

export const WORLD_PATHS: Record<string, readonly WorldPath[]> = {
  'cafe-es': [
    {id:'terrace', title:'Find a sunny seat', description:'Ask to sit outside.', souvenir:'Terrace postcard', icon:'postcard', ending:'Lola points out a table in the morning sun.', turn:{line:'¿Dónde quiere sentarse?', meaning:'Where would you like to sit?', goal:'Ask for a table outside.', answer:'Una mesa fuera, por favor', translation:'A table outside, please', choices:['Una mesa dentro, por favor','La cuenta, por favor'], reply:'¡Por aquí!', tip:'Fuera means outside; dentro means inside.'}},
    {id:'takeaway', title:'Take the city with you', description:'Ask to take your coffee to go.', souvenir:'Takeaway coffee', icon:'cup', ending:'Lola prepares a cup for your walk through Sevilla.', turn:{line:'¿Para aquí o para llevar?', meaning:'For here or to go?', goal:'Say it is to go.', answer:'Para llevar, por favor', translation:'To go, please', choices:['Para aquí, por favor','Hasta mañana'], reply:'¡Claro!', tip:'Para llevar is the expression for takeaway.'}},
  ],
  'station-es': [
    {id:'return', title:'Plan the return', description:'Buy a return ticket.', souvenir:'Return ticket', icon:'ticket', ending:'Mateo prints you a ticket for both journeys.', turn:{line:'¿Solo ida o ida y vuelta?', meaning:'One way or return?', goal:'Ask for a return ticket.', answer:'Ida y vuelta, por favor', translation:'Return, please', choices:['Solo ida, por favor','Dos cafés, por favor'], reply:'De acuerdo.', tip:'Ida y vuelta literally means going and returning.'}},
    {id:'clock', title:'Beat the clock', description:'Find out when the train leaves.', souvenir:'Departure board', icon:'sign', ending:'Mateo shows you the departure time so you can relax.', turn:{line:'¿Tiene alguna pregunta?', meaning:'Do you have a question?', goal:'Ask what time the train leaves.', answer:'¿A qué hora sale el tren?', translation:'What time does the train leave?', choices:['¿Dónde está el tren?','¿Cuánto cuesta el tren?'], reply:'A las nueve.', tip:'¿A qué hora...? asks at what time.'}},
  ],
  'market-es': [
    {id:'orange', title:'Try another fruit', description:'Add an orange to your basket.', souvenir:'Market orange', icon:'fruit', ending:'Inés adds a bright orange to your bag.', turn:{line:'¿Quiere algo más?', meaning:'Would you like anything else?', goal:'Ask for an orange.', answer:'Una naranja, por favor', translation:'An orange, please', choices:['Una manzana, por favor','No, gracias'], reply:'¡Aquí tiene!', tip:'Una naranja is one orange.'}},
    {id:'recommendation', title:'Ask a local', description:'Discover what the vendor recommends.', souvenir:'Market postcard', icon:'postcard', ending:'Inés recommends the pears today.', turn:{line:'Tenemos mucha fruta hoy.', meaning:'We have lots of fruit today.', goal:'Ask what she recommends.', answer:'¿Qué me recomienda?', translation:'What do you recommend?', choices:['¿Dónde está el mercado?','¿Qué hora es?'], reply:'¡Las peras!', tip:'Me recomienda asks for a recommendation for you.'}},
  ],
  'bakery-fr': [
    {id:'croissant', title:'Something buttery', description:'Add a croissant to your order.', souvenir:'Golden croissant', icon:'bread', ending:'Camille wraps a croissant for the road.', turn:{line:'Et avec ceci ?', meaning:'And with this?', goal:'Ask for a croissant.', answer:'Un croissant, s’il vous plaît', translation:'A croissant, please', choices:['Un café, s’il vous plaît','Non, merci'], reply:'Bien sûr !', tip:'Un is the masculine indefinite article.'}},
    {id:'price', title:'Check your coins', description:'Ask the price of the baguette.', souvenir:'Bakery receipt', icon:'ticket', ending:'Camille tells you the price and hands you a receipt.', turn:{line:'Vous avez une question ?', meaning:'Do you have a question?', goal:'Ask how much the baguette costs.', answer:'Combien coûte la baguette ?', translation:'How much does the baguette cost?', choices:['Où est la boulangerie ?','Quelle heure est-il ?'], reply:'Deux euros.', tip:'Combien coûte...? asks how much something costs.'}},
  ],
  'ramen-ja': [
    {id:'water', title:'Cool things down', description:'Ask for a glass of water.', souvenir:'Water cup', icon:'cup', ending:'Aki sets down a refreshing glass of water.', turn:{line:'ほかに何かいりますか？', meaning:'Do you need anything else?', goal:'Ask for water.', answer:'水をお願いします', translation:'Water, please', choices:['お茶をお願いします','いいえ、結構です'], reply:'はい、どうぞ。', tip:'水 (mizu) means water.'}},
    {id:'compliment', title:'Compliment the chef', description:'Tell Aki the meal was delicious.', souvenir:'Ramen bowl', icon:'bowl', ending:'Aki smiles when you compliment the meal.', turn:{line:'お味はいかがでしたか？', meaning:'How was the taste?', goal:'Say it was delicious.', answer:'おいしかったです', translation:'It was delicious', choices:['おはようございます','水をお願いします'], reply:'ありがとうございます！', tip:'おいしかったです is the polite past form of おいしい (delicious).'}},
  ],
  'gallery-fr': [
    {id:'painting',title:'A favorite painting',description:'Ask about a painting.',souvenir:'Gallery print',icon:'art',ending:'Noémie shows you the painting and its label.',turn:{line:'Ce tableau vous intéresse ?',meaning:'Does this painting interest you?',goal:'Ask who the artist is.',answer:'Qui est l’artiste ?',translation:'Who is the artist?',choices:['Où est la sortie ?','Quelle heure est-il ?'],reply:'Regardez le cartel.',tip:'Qui means who.'}},
    {id:'ticket',title:'A ticket to discover',description:'Buy a gallery ticket.',souvenir:'Gallery ticket',icon:'ticket',ending:'Noémie hands you a ticket and points to the exhibition.',turn:{line:'Que désirez-vous ?',meaning:'What would you like?',goal:'Request a ticket.',answer:'Un billet, s’il vous plaît',translation:'A ticket, please',choices:['Un café, s’il vous plaît','Une baguette, s’il vous plaît'],reply:'Bien sûr.',tip:'Un billet means a ticket.'}},
  ],
  'bookshop-ja': [
    {id:'novel',title:'A story to take home',description:'Ask for a novel.',souvenir:'Novel bookmark',icon:'book',ending:'Haru helps you select a novel.',turn:{line:'どんな本がいいですか？',meaning:'What kind of book would you like?',goal:'Say you would like a novel.',answer:'小説がいいです',translation:'I would like a novel',choices:['水がいいです','お茶がいいです'],reply:'おすすめはこちらです。',tip:'小説 (しょうせつ) means novel.'}},
    {id:'price',title:'A book within budget',description:'Ask how much this book costs.',souvenir:'Bookshop receipt',icon:'ticket',ending:'Haru tells you the price and wraps the book.',turn:{line:'この本はいかがですか？',meaning:'How about this book?',goal:'Ask how much this is.',answer:'これはいくらですか',translation:'How much is this?',choices:['これは何ですか','駅はどこですか'],reply:'千円です。',tip:'いくら asks how much.'}},
  ],
  'tram-es': [
    {id:'stop',title:'Find your stop',description:'Ask where to get off.',souvenir:'Tram route card',icon:'sign',ending:'Núria points out the stop you need.',turn:{line:'El tranvía va al centro.',meaning:'The tram goes to the city center.',goal:'Ask where to get off.',answer:'¿Dónde me bajo?',translation:'Where do I get off?',choices:['¿Dónde vivo?','¿Qué hora es?'],reply:'En la próxima parada.',tip:'Bajarse can mean getting off transport.'}},
    {id:'ticket',title:'Ready to ride',description:'Ask where to buy a ticket.',souvenir:'Tram ticket',icon:'ticket',ending:'Núria shows you the ticket machine.',turn:{line:'¿Tiene billete?',meaning:'Do you have a ticket?',goal:'Ask where to buy a ticket.',answer:'¿Dónde compro un billete?',translation:'Where do I buy a ticket?',choices:['¿Dónde compro pan?','¿Cuánto cuesta el café?'],reply:'En la máquina.',tip:'Compro means I buy.'}},
  ],
};


/** Follow-up responds directly to the route decision, then rejoins the closing turn. */
const FOLLOWUPS: Record<string, DialogueTurn> = {
  'cafe-es/terrace': {line:'¿Al sol o a la sombra?',meaning:'In the sun or in the shade?',goal:'Ask for a place in the sun.',answer:'Al sol, por favor',translation:'In the sun, please',choices:['A la sombra, por favor','Hasta luego'],reply:'¡Perfecto!',tip:'Al sol means in the sun.'},
  'cafe-es/takeaway': {line:'¿Con leche?',meaning:'With milk?',goal:'Say without milk, please.',answer:'Sin leche, por favor',translation:'Without milk, please',choices:['Con leche, por favor','Con agua, por favor'],reply:'De acuerdo.',tip:'Sin means without.'},
  'station-es/return': {line:'¿Para cuándo quiere volver?',meaning:'When would you like to return?',goal:'Say tomorrow.',answer:'Mañana, por favor',translation:'Tomorrow, please',choices:['Ahora, por favor','Ayer'],reply:'Muy bien.',tip:'Mañana can mean tomorrow.'},
  'station-es/clock': {line:'Sale a las nueve.',meaning:'It leaves at nine.',goal:'Confirm: at nine?',answer:'¿A las nueve?',translation:'At nine?',choices:['¿A las diez?','¿A las ocho?'],reply:'Sí, a las nueve.',tip:'A las introduces a clock time.'},
  'market-es/orange': {line:'¿Una o dos?',meaning:'One or two?',goal:'Confirm just one.',answer:'Solo una, gracias',translation:'Just one, thanks',choices:['Dos, gracias','Tres, gracias'],reply:'Perfecto.',tip:'Solo means just or only.'},
  'market-es/recommendation': {line:'Le recomiendo las peras.',meaning:'I recommend the pears.',goal:'Ask for one pear.',answer:'Una pera, por favor',translation:'One pear, please',choices:['Una naranja, por favor','Dos manzanas, por favor'],reply:'¡Aquí tiene!',tip:'Una pera means a pear.'},
  'bakery-fr/croissant': {line:'Vous en voulez deux ?',meaning:'Would you like two?',goal:'Say just one, please.',answer:'Un seul, s’il vous plaît',translation:'Just one, please',choices:['Deux, s’il vous plaît','Trois, s’il vous plaît'],reply:'Très bien.',tip:'Seul means only in this expression.'},
  'bakery-fr/price': {line:'La baguette coûte deux euros.',meaning:'The baguette costs two euros.',goal:'Say you will take it.',answer:'Je la prends',translation:'I will take it',choices:['Je ne sais pas','Je suis ici'],reply:'Très bien !',tip:'La refers to the feminine noun baguette.'},
  'ramen-ja/water': {line:'冷たい水でいいですか？',meaning:'Is cold water okay?',goal:'Say yes, please.',answer:'はい、お願いします',translation:'Yes, please',choices:['いいえ、結構です','おはようございます'],reply:'どうぞ。',tip:'はい means yes.'},
  'ramen-ja/compliment': {line:'また来てくださいね。',meaning:'Please come again.',goal:'Say you will come again.',answer:'また来ます',translation:'I will come again',choices:['もう帰ります','水をお願いします'],reply:'お待ちしています。',tip:'また means again.'},
  'gallery-fr/painting': {line:'Le cartel est à côté du tableau.',meaning:'The label is next to the painting.',goal:'Say you understand.',answer:'Je comprends',translation:'I understand',choices:['Je ne comprends pas','Je suis en retard'],reply:'Parfait !',tip:'Comprends means understand.'},
  'gallery-fr/ticket': {line:'Un billet ou deux ?',meaning:'One ticket or two?',goal:'Request just one ticket.',answer:'Un seul, merci',translation:'Just one, thanks',choices:['Deux, merci','Trois, merci'],reply:'Voilà.',tip:'Un seul means just one.'},
  'bookshop-ja/novel': {line:'この小説はいかがですか？',meaning:'How about this novel?',goal:'Say you will take this one.',answer:'これにします',translation:'I will take this one',choices:['あれは駅です','お茶をお願いします'],reply:'かしこまりました。',tip:'これ refers to something near you.'},
  'bookshop-ja/price': {line:'千円です。',meaning:'It is one thousand yen.',goal:'Say you will buy it.',answer:'買います',translation:'I will buy it',choices:['食べます','行きます'],reply:'ありがとうございます。',tip:'買います is the polite form of buy.'},
  'tram-es/stop': {line:'Es la próxima parada.',meaning:'It is the next stop.',goal:'Confirm: the next stop?',answer:'¿La próxima parada?',translation:'The next stop?',choices:['¿La primera calle?','¿La última estación?'],reply:'Sí, esa es.',tip:'Próxima means next.'},
  'tram-es/ticket': {line:'Puede comprarlo en la máquina.',meaning:'You can buy it at the machine.',goal:'Ask whether you can pay by card.',answer:'¿Puedo pagar con tarjeta?',translation:'Can I pay by card?',choices:['¿Puedo comer aquí?','¿Puedo sentarme?'],reply:'Sí, puede.',tip:'Puedo asks whether you can do something.'},
};
export function turnsForPath(adventure: Adventure, path: WorldPath): DialogueTurn[] {
  const turns = [...adventure.turns];
  const position = path.id === 'compliment' ? turns.length : turns.length - 1;
  turns.splice(position, 0, path.turn, FOLLOWUPS[adventure.id+'/'+path.id]);
  return turns;
}
