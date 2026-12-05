import {EXTRA_DIALOGUE_LANGUAGES,extraDialogueRows} from './mission-dialogues-expansion.ts';
// Original editorial draft dialogue prompts for the existing missions.
// English situation scaffolding remains visible, and other languages keep
// the full guided mission rather than displaying invented translations.
const rows=`
phrase-1|After work I went to the station with my friends, then bought some food on the way home.|Después del trabajo fui a la estación con mis amigos y luego compré comida de camino a casa.|Après le travail, je suis allé à la gare avec mes amis, puis j'ai acheté de quoi manger en rentrant.|仕事のあと、友達と駅に行って、それから帰り道で食べ物を買いました。
phrase-2|We can continue tomorrow at the same time.|Podemos continuar mañana a la misma hora.|Nous pouvons continuer demain à la même heure.|明日の同じ時間に続けましょう。
phrase-5|Look at this word on the page.|Mira esta palabra en la página.|Regarde ce mot sur la page.|このページの言葉を見てください。
phrase-7|Hello! Are you looking for something nearby?|¡Hola! ¿Busca algo por aquí?|Bonjour ! Vous cherchez quelque chose dans le quartier ?|こんにちは。この近くで何かお探しですか？
phrase-9|Good morning. How can I help you?|Buenos días. ¿En qué puedo ayudarle?|Bonjour. Que puis-je faire pour vous ?|おはようございます。ご用件は何でしょうか。
phrase-12|That's your bus on the board.|Ese es su autobús en el panel.|Votre bus est indiqué sur le tableau.|案内板にお乗りのバスが表示されています。
phrase-14|Welcome! What would you like?|¡Bienvenido! ¿Qué desea tomar?|Bienvenue ! Que désirez-vous ?|いらっしゃいませ。ご注文はお決まりですか？
phrase-15|We have tea and coffee today.|Hoy tenemos té y café.|Aujourd'hui, nous avons du thé et du café.|今日はお茶とコーヒーがあります。
phrase-17|Did you enjoy your drink?|¿Le ha gustado la bebida?|Vous avez apprécié votre boisson ?|お飲み物はいかがでしたか？
phrase-20|Before we continue, is everything clear?|Antes de continuar, ¿está todo claro?|Avant de continuer, tout est clair ?|続ける前に、何か不明な点はありますか？
phrase-21|How should I send you the information?|¿Cómo quiere que le envíe la información?|Comment voulez-vous que je vous envoie les informations ?|情報はどのようにお送りしましょうか？
phrase-22|When shall we meet again?|¿Cuándo nos reunimos otra vez?|Quand nous retrouvons-nous ?|次はいつ会いましょうか？
phrase-25|How does this size fit?|¿Qué tal le queda esta talla?|Cette taille vous convient-elle ?|このサイズはいかがですか？
phrase-26|Here is the smaller size.|Aquí tiene la talla más pequeña.|Voici la taille en dessous.|こちらが小さいサイズです。
phrase-28|How would you like to pay?|¿Cómo desea pagar?|Comment souhaitez-vous payer ?|お支払い方法はいかがなさいますか？
phrase-31|Do you have a reservation?|¿Tiene una reserva?|Vous avez une réservation ?|ご予約はありますか？
phrase-32|Is there anything else you would like to know about your stay?|¿Hay algo más que quiera saber sobre su estancia?|Y a-t-il autre chose que vous souhaitez savoir sur votre séjour ?|ご滞在について、ほかに知りたいことはありますか？
phrase-33|Here is your room key.|Aquí tiene la llave de su habitación.|Voici la clé de votre chambre.|こちらがお部屋の鍵です。
phrase-37|Hello. What's the matter?|Hola. ¿Qué ocurre?|Bonjour. Quel est le problème ?|こんにちは。どうされましたか？
phrase-39|What happened?|¿Qué ha pasado?|Que s'est-il passé ?|何があったのですか？
phrase-40|Go straight ahead, then turn left.|Siga recto y luego gire a la izquierda.|Allez tout droit, puis tournez à gauche.|まっすぐ進んで、それから左に曲がってください。
phrase-43|Hello! Nice to meet you.|¡Hola! Encantado de conocerte.|Salut ! Ravi de te rencontrer.|こんにちは！はじめまして。
phrase-46|What do you like?|¿Qué te gusta?|Qu'est-ce que tu aimes ?|何が好きですか？
phrase-47|It was nice talking to you.|Me ha gustado hablar contigo.|J'ai bien aimé parler avec toi.|お話できて楽しかったです。
`.trim().split('\n');
type Dialogue={english:string;es:string;fr:string;ja:string;de?:string;it?:string;pt?:string;zh?:string};
const dialogues=new Map<string,Dialogue>();
for(const row of rows){const [id,english,es,fr,ja]=row.split('|');if(!id||!english||!es||!fr||!ja||dialogues.has(id)||row.split('|').length!==5)throw Error('Invalid mission dialogue row');dialogues.set(id,{english,es,fr,ja});}
const extraSeen=new Set<string>();
for(const line of extraDialogueRows){
 const [id,de,it,pt,zh]=line.split('|');const row=dialogues.get(id);
 if(!row||extraSeen.has(id)||!de||!it||!pt||!zh||line.split('|').length!==5)throw Error('Invalid expanded dialogue row');
 extraSeen.add(id);Object.assign(row,{de,it,pt,zh});
}
if(extraSeen.size!==dialogues.size)throw Error('Expanded dialogue coverage incomplete');
export const DIALOGUE_LANGUAGES=['es','fr','ja',...EXTRA_DIALOGUE_LANGUAGES] as const;
export function missionDialogue(id:string,language:string):{word:string;english:string}|undefined{
 if(!DIALOGUE_LANGUAGES.includes(language as typeof DIALOGUE_LANGUAGES[number]))return;
 const row=dialogues.get(id);
 const word=row?.[language as typeof DIALOGUE_LANGUAGES[number]];
 if(row&&word)return {word,english:row.english};
 return undefined;
}
