import {PixelScene} from './pixel-scene';
import type {MissionScene} from '@/lib/phrase-missions';
export function MissionBackdrop({scene,label,reaction='idle'}:{scene:MissionScene;label:string;reaction?:'idle'|'happy'|'retry'}){
 if(scene!=='hotel'&&scene!=='office'&&scene!=='shop')return <PixelScene scene={scene} label={label} active reaction={reaction}/>;
 const hotel=scene==='hotel',shop=scene==='shop';
 // Original, intentionally small pixel-art rooms with an animated reaction
 // supplied by the adjacent UI. The scene never intercepts controls.
 return <svg viewBox="0 0 160 92" shapeRendering="crispEdges" className="block w-full h-full" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
 <rect width="160" height="92" fill={hotel?'#593d50':'#314b58'}/>
 <rect y="5" width="160" height="63" fill={hotel?'#b9816a':'#729f9e'}/>
 <rect y="65" width="160" height="27" fill={hotel?'#493940':'#32424e'}/>
 {[0,1,2,3,4,5,6,7].map(i=><g key={i}><rect x={i*22} y="66" width="1" height="26" fill="#20212b" opacity=".35"/><rect x={i*22} y="10" width="2" height="51" fill="#282330" opacity=".13"/></g>)}
 <rect x="12" y="13" width="41" height="37" fill="#3c3948"/><rect x="15" y="16" width="35" height="31" fill={hotel?'#ffc991':'#d4dfca'}/><rect x="31" y="16" width="2" height="31" fill="#6d665f"/><rect x="15" y="30" width="35" height="2" fill="#6d665f"/>
 <path d="M16 47h34l-4 9H8Z" fill="#e9cea1" opacity=".2"/>
 <rect x="66" y="13" width="29" height="16" fill="#302a38"/><rect x="69" y="16" width="23" height="10" fill={hotel?'#dbc27b':'#dbe7d9'}/><text x="80" y="23" fontSize="5.5" textAnchor="middle" fill="#332b36">{hotel?'LOBBY':shop?'CLOTHES':'OFFICE'}</text>
 {shop&&<g><rect x="4" y="27" width="49" height="3" fill="#523d51"/><rect x="6" y="30" width="2" height="31" fill="#523d51"/><rect x="49" y="30" width="2" height="31" fill="#523d51"/>{[0,1,2].map(i=><g key={i} transform={`translate(${10+i*12} 31)`}><path d="M3 0h6l4 4-2 5-3-2v17H1V7l-2 2-2-5Z" fill={['#b46c70','#e0bb77','#7c9aaf'][i]}/></g>)}</g>}
 <rect x="114" y="18" width="31" height="48" fill="#423a49"/><rect x="117" y="21" width="25" height="45" fill={hotel?'#8a5c52':'#667b82'}/><rect x="137" y="43" width="2" height="5" fill="#eed196"/>
 <rect x="54" y="49" width="57" height="24" fill={hotel?'#764a43':'#405866'}/><rect x="51" y="46" width="63" height="5" fill={hotel?'#edbc87':'#acc3b0'}/><rect x="59" y="54" width="47" height="15" fill="#24252d" opacity=".18"/>
 <rect x="82" y="37" width="16" height="10" fill="#2c3442"/><rect x="84" y="39" width="12" height="6" fill="#9cc8ba"/>
 <rect x="70" y="33" width="10" height="9" fill="#edbb8a"/><rect x="69" y="31" width="12" height="4" fill="#3f2935"/><rect x="67" y="43" width="16" height="3" fill={hotel?'#8b3859':'#546d95'}/>
 <rect x="20" y="57" width="13" height="10" fill="#ac7454"/><rect x="17" y="49" width="19" height="8" fill="#5c825e"/><rect x="23" y="39" width="9" height="11" fill="#729b68"/>
 <rect x="37" y="75" width="28" height="10" fill={hotel?'#94585f':'#547b7b'}/><rect x="40" y="77" width="22" height="6" fill="#1d2734" opacity=".2"/>
 <ellipse cx="43" cy="82" rx="8" ry="2" fill="#20242d" opacity=".4"/><rect x="39" y="62" width="8" height="8" fill="#f3c399"/><rect x="38" y="60" width="10" height="3" fill="#443b51"/><rect x="36" y="70" width="14" height="9" fill={reaction==='happy'?'#e5c477':'#68b7bd'}/><rect x="38" y="79" width="4" height="4" fill="#252c3b"/><rect x="45" y="79" width="4" height="4" fill="#252c3b"/>
 </svg>;
}
