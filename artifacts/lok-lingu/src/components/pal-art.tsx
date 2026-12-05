import type {StudioPal} from '@/lib/pal-studio';

/** Small original vector mascots; bounded geometry, no external assets. */
export function PalArt({pal,className=''}:{pal:StudioPal;className?:string}){
 const {color,accent,shape}=pal;
 return <svg aria-hidden="true" viewBox="0 0 120 112" className={className} fill="none" strokeLinejoin="round">
   <ellipse cx="60" cy="99" rx="35" ry="6" fill="#000" opacity=".24"/>
   <g stroke="#172334" strokeWidth="3" strokeLinecap="round">
    {shape==='rock'&&<><path d="M25 76 26 45 47 24 76 27 96 51 93 78 72 91 44 90Z" fill={color}/><path d="m26 45 29 16 21-34M55 61l17 30 24-40M25 76l30-15M47 24l8 37" stroke="#47796f"/><path d="m43 38 12-24 14 23-13 16Z" fill={accent}/><path d="M44 87v7m32-7v7" /></>}
    {shape==='cat'&&<><path d="M81 82q31 7 23-27-7-12-15 1" stroke={color} strokeWidth="11"/><path d="M33 60 27 24 48 37 72 37 93 24 87 59Q99 91 60 94 21 91 33 60Z" fill={color}/><path d="m33 32 12 12-12 5m54-17L75 44l12 5" fill={accent} stroke="none"/><path d="M44 38l6 12m10-13v11m10-10-6 12" stroke="#c27864"/><path d="M24 68h14m44 0h14M28 76l12-4m52 4-12-4" stroke="#ffd8b9"/></>}
    {shape==='planet'&&<><circle cx="60" cy="58" r="35" fill={color}/><path d="M34 38q21-14 48 0M29 55q18-9 34-6M43 85q24-1 40-13" stroke="#7c85d2" strokeWidth="5"/><ellipse cx="60" cy="59" rx="53" ry="13" transform="rotate(-21 60 59)" stroke={accent} strokeWidth="7"/><path d="m95 24 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill={accent}/><circle cx="37" cy="19" r="4" fill={accent}/></>}
    {shape==='moth'&&<><path d="M54 56Q15 9 11 44q-1 29 38 34Q20 87 38 99l18-20M66 56q39-47 43-12 1 29-38 34 29 9 11 21L64 79" fill={color}/><path d="M22 42q22 4 30 19m46-19q-22 4-30 19M33 82l16-6m38 6-16-6" stroke={accent} strokeWidth="5"/><ellipse cx="60" cy="65" rx="18" ry="27" fill={accent}/><path d="M54 39Q40 18 32 23m34 16q14-21 22-16" stroke={color} strokeWidth="5"/></>}
   </g>
   <g fill="#182636"><ellipse cx="48" cy="62" rx="3.6" ry="5"/><ellipse cx="72" cy="62" rx="3.6" ry="5"/><path d="M55 71q5 7 10 0" stroke="#182636" strokeWidth="2.5" strokeLinecap="round"/></g>
   <circle cx="39" cy="70" r="4" fill="#ff94ac" opacity=".8"/><circle cx="81" cy="70" r="4" fill="#ff94ac" opacity=".8"/>
 </svg>;
}
