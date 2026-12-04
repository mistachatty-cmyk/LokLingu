import type { SceneKind } from '@/data/adventures';

/** Original modular pixel-world tiles. No external images or runtime fetch. */
export function PixelScene({ scene, label, active = false, reaction = 'idle', playerX, playerColor = '#68b7bd', animateTraveler = false }: { scene: SceneKind; label: string; active?: boolean; reaction?: 'idle' | 'happy' | 'retry'; playerX?: number; playerColor?: string; animateTraveler?: boolean }) {
  const station = scene === 'station', market = scene === 'market', ramen = scene === 'ramen', bakery = scene === 'bakery';
  const special = scene==='gallery'||scene==='bookshop'||scene==='tram';
  const sky = scene==='gallery'?'#d9b991':scene==='bookshop'?'#b79a76':scene==='tram'?'#87aabd':station ? '#293e64' : ramen ? '#1c2041' : '#e0a66b';
  const wall = scene==='gallery'?'#b8a2a0':scene==='bookshop'?'#84614f':scene==='tram'?'#bba897':station ? '#4b5870' : ramen ? '#68374c' : bakery ? '#bd8866' : '#a76246';
  const floor = scene==='gallery'?'#776168':scene==='bookshop'?'#5a4e46':scene==='tram'?'#59656e':station ? '#30394b' : ramen ? '#332c44' : '#634451';
  return (
    <svg viewBox="0 0 160 92" shapeRendering="crispEdges" preserveAspectRatio="xMidYMid slice" className="w-full h-full block" role="img" aria-label={label}>
      <rect width="160" height="92" fill={sky}/>
      <rect y="12" width="160" height="60" fill={wall}/>
      <rect y="67" width="160" height="25" fill={floor}/>
      {Array.from({length:10},(_,i)=><g key={i}><rect x={i*18-8} y="74" width="16" height="1" fill="#151b2b" opacity=".38"/><rect x={i*18} y="85" width="16" height="1" fill="#151b2b" opacity=".45"/></g>)}
      {Array.from({length:8},(_,i)=><rect key={i} x={i*23} y="13" width="2" height="53" fill="#221e32" opacity=".19"/>)}
      <rect y="64" width="160" height="3" fill="#2c2232" opacity=".34"/>
      {!station && <g opacity=".18" fill="#f9d4a2"><path d="M13 49h22l17 18H29z"/><path d="M121 49h24l12 18h-18z"/></g>}
      <rect y="90" width="160" height="2" fill="#261f30" opacity=".4"/>
      {[1,2,3,4,5,6].map(i=><g key={i} opacity=".18"><rect x={i*25} y="82" width="1" height="10" fill="#120f20"/><rect x={i*25-10} y="72" width="1" height="10" fill="#120f20"/></g>)}
      {special ? <SpecialScene scene={scene}/> : station ? <g>
        <rect x="8" y="20" width="144" height="36" fill="#202a3c"/><rect x="12" y="24" width="136" height="26" fill="#7897ad"/>
        <rect x="12" y="30" width="136" height="13" fill="#bbced1"/><rect x="12" y="45" width="136" height="5" fill="#d96954"/>
        {[16,48,80,112].map(x=><g key={x}><rect x={x} y="28" width="21" height="13" fill="#263b52"/><rect x={x+2} y="29" width="16" height="3" fill="#719eae"/></g>)}
        <rect x="58" y="5" width="44" height="15" fill="#131e2e"/><text x="80" y="15" fontSize="6" textAnchor="middle" fill="#f8db82" fontFamily="monospace">ANDÉN 2</text>
        <rect x="4" y="4" width="36" height="13" fill="#182537"/><rect x="7" y="7" width="30" height="2" fill="#7fe2d1"/><rect x="7" y="11" width="14" height="1" fill="#b7cad3"/><rect x="25" y="11" width="12" height="1" fill="#b7cad3"/>
        <rect x="132" y="4" width="21" height="14" fill="#182537"/><text x="142" y="13" fontSize="6" fill="#f9db90" textAnchor="middle" fontFamily="monospace">08:15</text>
        <rect x="119" y="59" width="18" height="13" fill="#bf765a"/><rect x="122" y="56" width="12" height="4" fill="#48364a"/><rect x="123" y="62" width="2" height="8" fill="#8e4b47"/><rect x="133" y="62" width="2" height="8" fill="#8e4b47"/>
        <rect x="119" y="72" width="3" height="3" fill="#192232"/><rect x="134" y="72" width="3" height="3" fill="#192232"/>
        <g transform="translate(8 59)"><rect width="22" height="3" fill="#748c9c"/><rect x="1" y="4" width="20" height="3" fill="#354455"/><rect x="3" y="7" width="2" height="2" fill="#202a3c"/><rect x="17" y="7" width="2" height="2" fill="#202a3c"/></g>
        <rect y="68" width="160" height="2" fill="#f5cd73"/><rect y="72" width="160" height="2" fill="#fae3a6"/>
      </g> : <g>
        <rect x="10" y="19" width="28" height="34" fill="#473041"/><rect x="13" y="22" width="22" height="27" fill={ramen?'#7a91a3':'#eacf91'}/>
        <rect x="23" y="21" width="2" height="29" fill="#593447"/><rect x="12" y="34" width="24" height="2" fill="#593447"/>
        <rect x="118" y="19" width="32" height="34" fill="#473041"/><rect x="121" y="22" width="26" height="26" fill={ramen?'#7e8d9e':'#f5d399'}/>
        <rect x="133" y="21" width="2" height="30" fill="#593447"/>
        {market ? <g>
          <rect x="4" y="7" width="152" height="13" fill="#f4dab1"/>
          {[7,34,61,88,115,142].map(x=><rect key={x} x={x} y="7" width="13" height="13" fill="#328f81"/>)}
          {[26,110].map(x=><g key={x}><rect x={x} y="55" width="23" height="15" fill="#704638"/><rect x={x+2} y="54" width="19" height="5" fill="#b77d42"/>{[0,1,2,3].map(i=><rect key={i} x={x+2+i*5} y={51+i%2*2} width="5" height="5" fill={x<50?'#cb5149':'#eeaa4d'}/>)}</g>)}
        </g>:<g>
          <rect x="42" y="16" width="74" height="15" rx="1" fill="#34283a"/>
          <text x="79" y="26" fontSize="7" textAnchor="middle" fill="#fedc9a" fontFamily="monospace">{ramen?'ラーメン':bakery?'BOULANGERIE':'CAFÉ LINGU'}</text>
          <rect x="48" y="38" width="65" height="2" fill="#5a3640"/>
          {[52,66,80,94,108].map((x,i)=><g key={x}>{bakery?<rect x={x} y={33-i%2} width="8" height="4" fill="#efb663"/>:<><rect x={x} y="32" width="5" height="6" fill="#e7c8b3"/><rect x={x+5} y="33" width="2" height="3" fill="#d7ad91"/></>}</g>)}
          {ramen&&[18,135].map(x=><g key={x}><rect x={x} y="5" width="1" height="9" fill="#34233d"/><rect x={x-4} y="12" width="9" height="13" fill="#e56c59"/><rect x={x-2} y="13" width="5" height="10" fill="#fbb676"/><rect x={x-4} y="24" width="9" height="2" fill="#522e47"/></g>)}
        </g>}
        {scene==='cafe'&&<g>
          <g transform="translate(137 49)"><rect x="0" y="0" width="2" height="8" fill="#3e6756"/><rect x="-4" y="-1" width="5" height="3" fill="#7fb77c"/><rect x="1" y="-5" width="6" height="4" fill="#579678"/><rect x="-2" y="5" width="8" height="7" fill="#bb805a"/><rect x="-3" y="4" width="10" height="2" fill="#dfae7b"/></g>
          <rect x="43" y="45" width="24" height="10" fill="#473f4d"/><rect x="45" y="42" width="20" height="3" fill="#92929d"/><rect x="46" y="47" width="18" height="6" fill="#b2a7a6"/><rect x="52" y="47" width="7" height="3" fill="#302d39"/><rect x="54" y="50" width="2" height="4" fill="#c4b3a4"/>
          <rect x="96" y="49" width="9" height="5" fill="#e6cfaf"/><rect x="105" y="50" width="3" height="3" fill="#e6cfaf"/><rect x="95" y="54" width="13" height="1" fill="#bca182"/>
          <path d="M100 46v-2h2v-3h-2" stroke="#f5dfb9" fill="none" opacity=".6"/>
          <rect x="4" y="54" width="21" height="4" fill="#62404a"/><rect x="12" y="58" width="3" height="12" fill="#362a38"/>
        </g>}
        {bakery&&<g>
          <rect x="8" y="14" width="30" height="3" fill="#dab88b"/><rect x="10" y="18" width="26" height="1" fill="#7b5046"/>
          {[0,1,2].map(i=><g key={i}><rect x={42+i*8} y={46-i%2*2} width="6" height="8" fill="#d9a359"/><rect x={43+i*8} y={47-i%2*2} width="4" height="2" fill="#f7d28f"/><rect x={44+i*8} y={51-i%2*2} width="2" height="1" fill="#8e5a38"/></g>)}
          <rect x="96" y="46" width="18" height="8" fill="#80583d"/><rect x="98" y="45" width="5" height="6" fill="#f5bb68"/><rect x="105" y="42" width="6" height="9" fill="#e3a34d"/><rect x="105" y="44" width="6" height="1" fill="#f5db9c"/>
          <rect x="6" y="57" width="18" height="10" fill="#4d3f43"/><path d="M8 59h14M9 62h12" stroke="#f2daa2" strokeWidth="1"/>
        </g>}
        {ramen&&<g>
          <rect x="120" y="38" width="20" height="10" fill="#3e3548"/><rect x="122" y="40" width="16" height="6" fill="#bec7c6"/><path d="M124 42h12M124 44h8" stroke="#6e6270" strokeWidth="1"/>
          {[43,103].map(x=><g key={x}><rect x={x} y="48" width="12" height="3" fill="#e9cba6"/><rect x={x+2} y="51" width="8" height="3" fill="#ce886e"/><rect x={x+4} y="47" width="6" height="1" fill="#f7c26c"/><path d={`M${x+4} 45v-2h2v-3`} stroke="#f8e7c7" fill="none" opacity=".7"/></g>)}
          <rect x="7" y="30" width="23" height="3" fill="#67415d"/><rect x="7" y="33" width="10" height="18" fill="#c76c64"/><rect x="19" y="33" width="11" height="18" fill="#b95f5e"/><rect x="9" y="36" width="6" height="1" fill="#e9af8a"/>
          <rect x="129" y="54" width="5" height="14" fill="#d1ae79"/><rect x="142" y="54" width="5" height="14" fill="#d1ae79"/>
        </g>}
        {market&&<g>
          {[7,132].map((x,i)=><g key={x}><rect x={x} y="57" width="20" height="14" fill="#714c37"/><rect x={x+2} y="60" width="16" height="2" fill="#bc8854"/><rect x={x+2} y="66" width="16" height="2" fill="#bc8854"/>{[0,1,2].map(j=><g key={j}><rect x={x+2+j*6} y={53+j%2} width="5" height="5" fill={i?'#f3ca76':'#71af74'}/><rect x={x+3+j*6} y={52+j%2} width="2" height="1" fill="#37644e"/></g>)}</g>)}
          <rect x="50" y="41" width="17" height="8" fill="#e9d3ab"/><text x="58" y="47" fontSize="5" fill="#563a39" textAnchor="middle" fontFamily="monospace">2 €</text>
        </g>}
        <rect x="39" y="57" width="82" height="17" fill="#633c38"/>
        <rect x="40" y="69" width="80" height="2" fill="#392b33" opacity=".5"/><rect x="36" y="54" width="88" height="5" fill="#dcaa78"/><rect x="44" y="63" width="72" height="2" fill="#a26d51"/>
      </g>}
      <g transform={station||scene==='tram'||scene==='gallery'?'translate(74 39)':'translate(73 33)'}>
        <rect x="0" y="0" width="14" height="13" fill="#302637"/><rect x="2" y="3" width="10" height="11" fill={market?"#ad765b":station?"#d59a76":ramen?"#edb98c":"#e8ae87"}/>
        {bakery&&<><rect x="-1" y="-3" width="16" height="5" fill="#efe0cb"/><rect x="2" y="-6" width="11" height="4" fill="#fff2d9"/></>}
        {market&&<><rect x="-2" y="0" width="18" height="3" fill="#f0c879"/><rect x="1" y="-4" width="12" height="5" fill="#c59957"/></>}
        {scene==='cafe'&&<rect x="-2" y="3" width="3" height="13" fill="#5e3440"/>}
        <rect x="0" y="0" width="13" height="4" fill={ramen?'#28394b':market?'#4b302e':station?'#4a3941':bakery?'#856343':'#5e3440'}/><rect x="3" y="7" width="2" height="2" fill="#382b38"/><rect x="9" y="7" width="2" height="2" fill="#382b38"/>{reaction==='happy'?<path d="M5 10v2h5v-2" fill="none" stroke="#a75567" strokeWidth="1"/>:<rect x="6" y="11" width="3" height="1" fill="#b26265"/>}
        <rect x="-1" y="14" width="16" height="16" fill={scene==='gallery'?'#6f607e':scene==='bookshop'?'#9a6a4a':scene==='tram'?'#af8562':station?'#587785':ramen?'#d37b71':'#356d67'}/><rect x="3" y="16" width="8" height="13" fill={station?'#233d55':'#d7c7a7'}/><rect x="0" y="28" width="6" height="4" fill="#282637"/><rect x="8" y="28" width="6" height="4" fill="#282637"/>
        {station&&<><rect x="3" y="17" width="3" height="2" fill="#edd187"/><rect x="5" y="19" width="3" height="2" fill="#afc7c9"/></>}
        {scene==='cafe'&&<rect x="3" y="22" width="8" height="2" fill="#b58e66"/>}
        {active&&<g transform="translate(8 4)"><rect x="13" y="-10" width="12" height="9" fill="#fcf0d2"/>{reaction==='happy'?<path d="M15 -6l3 3 5-5" fill="none" stroke="#45856b" strokeWidth="2"/>:<><rect x="15" y="-7" width="2" height="2" fill="#68415b"/><rect x="19" y="-7" width="2" height="2" fill="#68415b"/></>}<rect x="16" y="-1" width="2" height="3" fill="#fcf0d2"/></g>}
      </g>
      {playerX !== undefined && <g transform={`translate(${playerX} 68)`} style={animateTraveler?{transform:`translate(${playerX}px, 68px)`,transition:'transform 300ms cubic-bezier(.25,.8,.25,1)'}:undefined}>
        <rect x="-7" y="19" width="15" height="3" fill="#201d2c" opacity=".5"/>
        <rect x="-6" y="10" width="12" height="9" fill={playerColor}/><rect x="-7" y="11" width="3" height="7" fill="#d9a581"/><rect x="4" y="11" width="3" height="7" fill="#d9a581"/>
        <rect x="-5" y="0" width="10" height="10" fill="#efbd91"/><rect x="-6" y="-2" width="12" height="5" fill="#3e394c"/><rect x="-6" y="2" width="2" height="5" fill="#3e394c"/>
        <rect x="-2" y="4" width="1" height="2" fill="#292437"/><rect x="2" y="4" width="1" height="2" fill="#292437"/><rect x="-2" y="7" width="4" height="1" fill="#b8776c"/>
        <rect x="-5" y="18" width="4" height="3" fill="#292437"/><rect x="2" y="18" width="4" height="3" fill="#292437"/>
        <rect x="-3" y="11" width="6" height="2" fill="#f9d58e"/><rect x="-3" y="13" width="2" height="5" fill="#f9d58e"/>
      </g>}
      {scene==='cafe'&&<LibraryMotif kind="flower" x={138} y={43}/>}
      {scene==='bookshop'&&<LibraryMotif kind="flower" x={104} y={46}/>}
      {active&&reaction==='happy'&&<><LibraryMotif kind="star" x={64} y={30}/><LibraryMotif kind="spark" x={97} y={28}/></>}
      <rect x="3" y="3" width="2" height="2" fill="#ffeab7" opacity=".65"/>
    </svg>
  );
}

/** Hand-authored, original scene tiles: no third-party painting dependencies. */
function SpecialScene({scene}:{scene:SceneKind}) {
  if(scene==='gallery')return <g>
    <rect x="4" y="12" width="152" height="2" fill="#f2d6ad"/><rect x="4" y="62" width="152" height="4" fill="#806977"/>
    {[12,109].map(x=><g key={x}><rect x={x} y="20" width="38" height="31" fill="#76553c"/><rect x={x+2} y="22" width="34" height="27" fill="#edc77b"/><rect x={x+5} y="25" width="28" height="21" fill="#89aab1"/></g>)}
    <rect x="17" y="36" width="28" height="10" fill="#48766d"/><path d="M17 40 26 30 33 37 40 26 45 36v10H17z" fill="#678e82"/><path d="M17 44h28v2H17z" fill="#b4c293"/><rect x="34" y="27" width="4" height="4" fill="#eed499"/>
    <rect x="114" y="25" width="28" height="21" fill="#927b9a"/><rect x="117" y="28" width="10" height="13" fill="#d69b72"/><path d="M128 29h10v5h-4v7h-6z" fill="#c6aca0"/>
    {[31,128].map(x=><rect key={x} x={x-5} y="53" width="10" height="3" fill="#e6d4b8"/>)}
    <g transform="translate(122 31)"><rect x="4" y="0" width="6" height="7" fill="#e8dcc2"/><rect x="2" y="7" width="10" height="14" fill="#beb4a4"/><rect x="4" y="11" width="6" height="10" fill="#e8dcc2"/><rect x="0" y="21" width="14" height="3" fill="#e7d3b5"/><rect x="2" y="24" width="10" height="9" fill="#9d8b8b"/></g>
    <rect x="62" y="17" width="36" height="12" fill="#443b50"/><text x="80" y="25" fontSize="5.5" textAnchor="middle" fontFamily="monospace" fill="#f2ddbc">GALERIE</text>
    <rect x="48" y="74" width="64" height="13" fill="#655268"/><rect x="51" y="76" width="58" height="9" fill="#8d6c80"/><rect x="54" y="78" width="52" height="5" fill="#ba947e"/>
  </g>;
  if(scene==='bookshop')return <g>
    {[8,112].map(x=><g key={x}><rect x={x} y="18" width="40" height="44" fill="#422f32"/><rect x={x+2} y="20" width="36" height="40" fill="#6e4c3d"/>
      {[25,39,53].map((y,j)=><g key={y}>{Array.from({length:8},(_,i)=><g key={i}><rect x={x+4+i*4} y={y-(i+j)%4} width="3" height={8+(i+j)%4} fill={['#b66d63','#7c9f98','#e2c18c','#91819c'][i%4]}/><rect x={x+4+i*4} y={y+3} width="3" height="1" fill="#e7d9b1" opacity=".7"/></g>)}<rect x={x+2} y={y+8} width="36" height="2" fill="#b38b62"/></g>)}
    </g>)}
    <rect x="56" y="16" width="48" height="13" fill="#302e3b"/><text x="80" y="25" fontFamily="monospace" fontSize="7" textAnchor="middle" fill="#f6d6a0">本屋</text>
    <rect x="57" y="34" width="46" height="21" fill="#a39b83"/><rect x="60" y="36" width="40" height="16" fill="#e6cc97"/><rect x="79" y="36" width="2" height="16" fill="#795b4e"/>
    <rect x="50" y="57" width="60" height="15" fill="#483a3a"/><rect x="48" y="54" width="64" height="4" fill="#d1a876"/><rect x="54" y="61" width="52" height="2" fill="#a77755"/>
    <rect x="116" y="48" width="14" height="8" fill="#d7b687"/><rect x="122" y="47" width="3" height="12" fill="#bb6467"/>
    <rect x="65" y="78" width="30" height="7" fill="#78604f"/><rect x="68" y="80" width="24" height="3" fill="#c5ac82"/>
  </g>;
  return <g>
    {[0,42,85,126].map((x,i)=><g key={x}><rect x={x} y={12+i%2*5} width="39" height="38" fill={i%2?'#c5a18e':'#d4bd9c'}/>{[7,21].map(dx=><rect key={dx} x={x+dx} y={19+i%2*5} width="8" height="12" fill="#6a7980"/>)}</g>)}
    <rect x="0" y="49" width="160" height="18" fill="#59666c"/><rect x="0" y="63" width="160" height="2" fill="#d6c5a3"/>
    <rect x="7" y="22" width="105" height="36" rx="2" fill="#2e5764"/><rect x="9" y="25" width="100" height="23" fill="#d2e0dd"/><rect x="9" y="49" width="100" height="5" fill="#82a79c"/>
    {[13,34,55,76,97].map(x=><g key={x}><rect x={x} y="28" width="15" height="14" fill="#436271"/><rect x={x+2} y="29" width="10" height="2" fill="#9fbdc6"/></g>)}
    <rect x="51" y="26" width="2" height="23" fill="#5d7777"/><rect x="70" y="26" width="2" height="23" fill="#5d7777"/><rect x="23" y="55" width="12" height="5" fill="#2b353e"/><rect x="87" y="55" width="12" height="5" fill="#2b353e"/>
    <rect x="66" y="13" width="28" height="9" fill="#2b3e4a"/><text x="80" y="19" textAnchor="middle" fontSize="5" fontFamily="monospace" fill="#efdfac">TRAM</text>
    <rect x="121" y="39" width="17" height="26" fill="#3e555d"/><rect x="123" y="42" width="13" height="11" fill="#aecdb9"/><rect x="125" y="55" width="9" height="3" fill="#e8c986"/><rect x="126" y="60" width="7" height="2" fill="#b1c3c4"/>
    <rect x="141" y="17" width="2" height="46" fill="#445964"/><rect x="138" y="17" width="10" height="9" fill="#477b79"/><text x="143" y="23" textAnchor="middle" fontSize="5" fill="#f2e7ce">T</text>
  </g>;
}

export function LocalPortrait({scene,reaction='idle'}:{scene:SceneKind;reaction?:'idle'|'happy'|'retry'}) {
  const skin=scene==='market'?'#ad765b':scene==='station'?'#d59a76':scene==='gallery'?'#e9bc94':'#e8ae87';
  const hair=scene==='ramen'||scene==='bookshop'?'#28394b':scene==='market'?'#4b302e':scene==='bakery'?'#856343':'#5e3440';
  return <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className="h-12 w-12 rounded-xl shrink-0" aria-hidden="true">
    <rect width="32" height="32" fill="#393348"/><rect x="2" y="2" width="28" height="28" fill="#6f6076"/>
    <rect x="5" y="24" width="22" height="8" fill={scene==='gallery'?'#a798c1':scene==='tram'?'#bf9875':'#6aa59a'}/>
    <rect x="9" y="5" width="15" height="17" fill={hair}/><rect x="10" y="9" width="13" height="14" fill={skin}/><rect x="8" y="13" width="2" height="5" fill={skin}/>
    <rect x="11" y="5" width="13" height="6" fill={hair}/><rect x="12" y="14" width="2" height="2" fill="#292437"/><rect x="19" y="14" width="2" height="2" fill="#292437"/>
    {reaction==='happy'?<path d="M14 18v2h5v-2" fill="none" stroke="#8f4b5b" strokeWidth="1"/>:<rect x="15" y="19" width="4" height="1" fill="#8f4b5b"/>}
    {scene==='bakery'&&<><rect x="8" y="4" width="17" height="5" fill="#f2ddbd"/><rect x="12" y="2" width="10" height="3" fill="#f2ddbd"/></>}
    <rect x="13" y="23" width="6" height="5" fill={skin}/><rect x="10" y="27" width="12" height="3" fill="#d9c29d"/>
  </svg>;
}

// Original indexed motifs from the Lok Pixel Library documented shared sprite kit
// (src/assets/sprites.js, blob 75bb0a506c7b2646c2c119e5fdd85b5e7bef2c0b).
// Render to this scene's integer grid rather than importing the library runtime.
const LIBRARY_MOTIFS = {
  flower: {rows:['..a.a..','.aaaaa.','.aacaa.','.aaaaa.','..a.a..','...g...','..gg...'],palette:{a:'#ff9ccb',c:'#ffe566',g:'#4f9a3a'}},
  star: {rows:['..a..','.aaa.','aaaaa','.aaa.','..a..'],palette:{a:'#ffe566'}},
  spark: {rows:['.a.','aaa','.a.'],palette:{a:'#fff4b0'}},
} as const;
function LibraryMotif({kind,x,y}:{kind:keyof typeof LIBRARY_MOTIFS;x:number;y:number}) {
  const {rows,palette}=LIBRARY_MOTIFS[kind];
  return <g transform={`translate(${x} ${y})`} aria-hidden="true">{rows.flatMap((row,j)=>Array.from(row).map((c,i)=>c==='.'?null:<rect key={j*8+i} x={i} y={j} width="1" height="1" fill={(palette as Record<string,string>)[c]}/>))}</g>;
}
