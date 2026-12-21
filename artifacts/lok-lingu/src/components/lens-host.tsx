import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { startLens, stopLens, setLensRoute } from '@/lib/lens';

/** Mounts Lok Lens once for the whole app. It draws nothing itself. */
export function LensHost() {
  const [location] = useLocation();
  useEffect(() => { void startLens(); const on = () => { void startLens(); }; addEventListener('lok-lens-change', on); return () => { removeEventListener('lok-lens-change', on); stopLens(); }; }, []);
  useEffect(() => { setLensRoute(location); }, [location]);
  return null;
}
