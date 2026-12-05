import {readdirSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
export const OFFLINE_ROUTES=['','game','draw','phrases','phrases/missions','study','study/deck','study/workspaces','updates','numbers','numbers/everyday','numbers/decimals','numbers/listen','adventures','vault','rush','leaderboard','stats','themes','pal-studio','celebrations','explore','inventory','roadmap','journal','library','loksets','canvas-design','onboarding','settings','integrations'];
const common=['index.html','manifest.json','favicon.svg','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','audio-processor.js'];
export function generateOfflineWorker(directory){
 const files=[...common,...readdirSync(join(directory,'assets'),{recursive:true}).filter(f=>/\.(js|css|woff2?|ttf|svg|png|webp|jpg|jpeg|json|mp3|ogg)$/i.test(f)).map(f=>'assets/'+f)].sort();
 const hash=createHash('sha256');let bytes=0;
 for(const file of files){const path=join(directory,file);const data=readFileSync(path);hash.update(file+'\0');hash.update(data);bytes+=statSync(path).size;}
 const template=readFileSync(new URL('./offline-worker-template.js',import.meta.url),'utf8');
 hash.update(template);hash.update(JSON.stringify(OFFLINE_ROUTES));
 if(bytes>12*1024*1024)throw Error('Offline shell exceeds 12 MiB: '+bytes);
 const build=hash.digest('hex').slice(0,16);
 writeFileSync(join(directory,'sw.js'),'const BUILD_ID='+JSON.stringify(build)+';\nconst ASSET_PATHS='+JSON.stringify(files)+';\nconst ROUTES='+JSON.stringify(OFFLINE_ROUTES)+';\n'+template);
 console.log('Offline shell '+build+': '+files.length+' assets, '+(bytes/1024/1024).toFixed(2)+' MiB; excludes API, updater feed and OCR model downloads.');
 return {build,files,bytes};
}
