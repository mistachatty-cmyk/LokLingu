import { useEffect, useRef } from 'react';
import { createLensPanel } from '@/lib/lok-lens';
import { panelHost } from '@/lib/lens';

/** Settings block for Lok Lens. The panel itself is the shared one from the universal Lens package, so it looks and works the same in every Lok app. */
export function LensSettings() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const panel = createLensPanel(ref.current!, panelHost()); return () => panel.destroy(); }, []);
  return <div ref={ref} className="py-2" />;
}
