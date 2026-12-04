/** Original Lok Updater marks. No stock icon library or emoji. */
export function UpdaterGlyph({kind='package',className='',size=18}: {kind?:'package'|'check'|'globe'|'clock'|'refresh'|'back'|'search'|'offline'|'link';className?:string;size?:number}) {
  const paths = {
    package: <><path d="M3.5 8.5 12 3l8.5 5.5v10L12 22l-8.5-3.5z"/><path d="m3.5 8.5 8.5 5 8.5-5M12 13.5V22M8 5.5l8.5 5"/></>,
    check: <><path d="m3 13 4 4 8-10m-5 10 3 3 8-11"/><path d="M3 5h6"/></>,
    globe: <><path d="M12 2.5 22 8v8L12 21.5 2 16V8zM2 8l20 8M2 16 22 8M12 2.5v19"/></>,
    clock: <><path d="M12 2.5 21 7.5v10L12 22 3 17.5v-10zM12 6v6l4 3"/></>,
    refresh: <><path d="M18 7 12 3 5 7v5m1 5 6 4 7-4v-5M14 7h4V3M10 17H6v4"/></>,
    back: <><path d="m11 4-8 8 8 8M3 12h18"/></>,
    search: <><path d="M4 4h10l4 4v6l-4 4H8l-4-4zM16 16l5 5"/></>,
    offline: <><path d="m3 4 18 16M2 10l5-4 5-1 5 1 5 4M6 14l6-3 6 3M10 19h4"/></>,
    link: <><path d="M10 4H4v16h16v-6M13 4h7v7M20 4l-9 9"/></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>{paths[kind]}</svg>;
}
