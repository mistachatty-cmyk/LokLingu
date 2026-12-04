import type { WorldPath } from '@/data/world-paths';

/** Pixel souvenirs are original art, drawn on a 24-unit grid. */
export function WorldSouvenir({icon, collected = true}: {icon: WorldPath['icon']; collected?: boolean}) {
  return <svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className={`w-10 h-10 shrink-0 ${collected?'':'opacity-30 grayscale'}`}>
    <rect x="2" y="2" width="20" height="20" rx="2" fill="#322b40"/><rect x="3" y="3" width="18" height="18" rx="2" fill="#4b3e51"/>
    {icon==='cup'?<><rect x="6" y="9" width="10" height="9" fill="#f2d3ab"/><rect x="16" y="10" width="3" height="6" fill="#d8ad82"/><rect x="8" y="11" width="5" height="2" fill="#b27758"/><path d="M9 7V5h2V3M13 7V5" stroke="#f1d6ac" fill="none"/></>:
    icon==='ticket'?<><rect x="4" y="8" width="16" height="9" fill="#e6c383"/><rect x="6" y="10" width="6" height="1" fill="#885b52"/><rect x="6" y="13" width="9" height="1" fill="#885b52"/><rect x="16" y="9" width="1" height="7" fill="#b1856a"/></>:
    icon==='fruit'?<><rect x="7" y="10" width="11" height="8" fill="#e79543"/><rect x="9" y="8" width="7" height="12" fill="#e79543"/><rect x="11" y="6" width="3" height="3" fill="#4f956d"/><rect x="14" y="5" width="4" height="2" fill="#6dbd80"/><rect x="9" y="11" width="2" height="3" fill="#ffd184"/></>:
    icon==='bread'?<><path d="M5 14h2v-3h3V8h5v2h3v3h2v4h-4v-2h-3v2H5z" fill="#df9e52"/><path d="M10 11v3M14 9v4M17 13v3" stroke="#ffe0a2" strokeWidth="2"/></>:
    icon==='bowl'?<><rect x="5" y="11" width="14" height="3" fill="#f3cf8e"/><rect x="6" y="14" width="12" height="4" fill="#d7796c"/><rect x="9" y="18" width="6" height="1" fill="#e5af8d"/><path d="M8 10V6h2V4M13 10V7h2V5" fill="none" stroke="#f5e3c0"/></>:
    icon==='book'?<><rect x="5" y="5" width="14" height="15" fill="#a86c64"/><rect x="7" y="7" width="10" height="11" fill="#e5c99b"/><rect x="11" y="7" width="3" height="10" fill="#bd6a72"/><rect x="8" y="9" width="2" height="1" fill="#947763"/></>:
    icon==='art'?<><rect x="4" y="5" width="16" height="14" fill="#e3bb75"/><rect x="6" y="7" width="12" height="10" fill="#8baab3"/><path d="M6 14l4-4 3 3 2-2 3 3v3H6z" fill="#4e8275"/></>:
    icon==='sign'?<><rect x="4" y="5" width="16" height="13" fill="#253b50"/><path d="M6 8h12M6 11h7M6 14h10" stroke="#ebc784"/><rect x="11" y="18" width="2" height="3" fill="#8d7b7c"/></>:
    <><rect x="4" y="6" width="16" height="12" fill="#e9cda4"/><rect x="6" y="8" width="12" height="8" fill="#8dadb5"/><path d="M6 16v-3h3v-3h3v2h2v-2h4v6z" fill="#497d72"/><rect x="15" y="9" width="2" height="2" fill="#f4d58b"/></>}
  </svg>
}
