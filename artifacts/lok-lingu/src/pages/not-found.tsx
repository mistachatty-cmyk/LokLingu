import { useLocation } from 'wouter';
import { LokLinguMark } from '@/components/lok-lingu-mark';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const [, setLocation] = useLocation();
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center gap-4 px-6 text-center bg-background text-foreground">
      <LokLinguMark className="w-20 h-20 text-foreground" />
      <h1 className="text-2xl font-black uppercase tracking-tight">Nothing here</h1>
      <p className="text-sm text-muted-foreground max-w-xs">
        This page does not exist. Head back to the arcade and keep going.
      </p>
      <Button onClick={() => setLocation('/')}>Back to Lok Lingu</Button>
    </div>
  );
}
