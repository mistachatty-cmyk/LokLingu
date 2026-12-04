import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { matchWord, toLocale } from '@/lib/speech-utils';

interface Recognition {
  lang:string; continuous:boolean; interimResults:boolean;maxAlternatives:number;
  onresult:((e:{resultIndex:number;results:ArrayLike<{isFinal:boolean}&ArrayLike<{transcript:string}>>})=>void)|null;
  onerror:((e:{error:string})=>void)|null; onend:(()=>void)|null;
  start():void; abort():void;
}
function recognitionConstructor() {
  if(typeof window==='undefined')return null;
  const w=window as unknown as {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
  return w.SpeechRecognition??w.webkitSpeechRecognition??null;
}
/** One explicit utterance at a time. No always-on stream, auto restart, or accent grade. */
export function WorldVoiceAnswer({lang,target,alternates,correct,onAccept,onFallback,onActive}:{
  lang:string;target:string;alternates?:string[];correct:boolean;onAccept:()=>void;onFallback:()=>void;onActive:(active:boolean)=>void;
}) {
  const [listening,setListening]=useState(false);
  const [heard,setHeard]=useState('');
  const [matched,setMatched]=useState(false);
  const [message,setMessage]=useState('');
  const rec=useRef<Recognition|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const activeCallback=useRef(onActive);activeCallback.current=onActive;
  function stop() {
    if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}
    const r=rec.current;rec.current=null;
    if(r){r.onend=null;r.onerror=null;r.onresult=null;try{r.abort()}catch{}}
    setListening(false);activeCallback.current(false);
  }
  useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);const r=rec.current;rec.current=null;if(r){r.onend=null;r.onerror=null;r.onresult=null;try{r.abort()}catch{}}activeCallback.current(false);},[]);
  function start() {
    const Recognition=recognitionConstructor();
    if(!Recognition){setMessage('Speech recognition is unavailable on this device. You can use phrase choices.');return;}
    if(rec.current)return;
    setHeard('');setMatched(false);setMessage('');
    if('speechSynthesis' in window)window.speechSynthesis.cancel();
    let r:Recognition;
    try {r=new Recognition();} catch {setMessage('Could not start the microphone. Use phrase choices instead.');return;}
    rec.current=r;r.lang=toLocale(lang);r.continuous=false;r.interimResults=false;r.maxAlternatives=3;
    r.onresult=e=>{
      if(rec.current!==r)return;
      for(let i=e.resultIndex;i<e.results.length;i++){const result=e.results[i];if(!result.isFinal)continue;
        const values=Array.from(result).map(a=>a.transcript);
        const best=values.find(v=>matchWord(v,target,alternates??[]));
        setHeard(best??values[0]??'');setMatched(!!best);
        setMessage(best?'The browser recognized your target phrase. Confirm to continue.':'The browser did not recognize the target phrase. Retry or use choices; nothing is deducted.');
        stop();return;
      }
    };
    r.onerror=e=>{if(rec.current!==r)return;setMessage(e.error==='not-allowed'?'Microphone permission was denied. Use choices or allow access.':'Recognition was interrupted. Retry or use choices.');stop();};
    r.onend=()=>{if(rec.current!==r)return;setMessage('No final response was recognized. Try again or use choices.');stop();};
    try{r.start();setListening(true);activeCallback.current(true);timer.current=setTimeout(()=>{if(rec.current===r){setMessage('Listening ended. Try again or use choices.');stop();}},15000);}catch{setMessage('The microphone could not start. Use choices or try again.');stop();}
  }
  return <div className="rounded-xl border border-border bg-card p-3 space-y-3">
    <p className="text-xs text-muted-foreground">Speak the target phrase. Your browser may process speech online. Recognition checks words, not pronunciation quality.</p>
    {!correct&&<Button className="w-full min-h-12" onClick={listening?()=>{stop();setMessage('Microphone stopped. Try again anytime.');}:start}>{listening?<><Square size={16}/> Stop listening</>:<><Mic size={18}/> Speak response</>}</Button>}
    {heard&&<p className="text-sm break-words"><span className="text-muted-foreground">Recognized: </span><span lang={lang}>{heard}</span></p>}
    <p role="status" className="text-xs text-muted-foreground">{listening?'Listening…':message}</p>
    {!correct&&matched&&<Button className="w-full min-h-11" onClick={onAccept}><Check size={16}/> Confirm response</Button>}
    {!correct&&<Button variant="outline" className="w-full min-h-11" onClick={()=>{stop();onFallback()}}>Use phrase choices instead</Button>}
  </div>;
}
