import type { Experience, PlayMode } from '@/lib/experience';

export function ExperiencePicker({ mode, value, onChange }: {
  mode: PlayMode; value: Experience; onChange: (value: Experience) => void;
}) {
  return (
    <fieldset className="rounded-xl border border-border bg-card/60 p-2.5 space-y-2">
      <legend className="px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        {mode === 'voice' ? 'Voice' : 'Draw'} experience
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {(['classic', 'enhanced'] as const).map((option) => (
          <button key={option} type="button" aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={`min-h-11 rounded-lg border px-2 py-2 text-xs font-bold transition-colors focus-visible:ring-2 focus-visible:ring-primary ${value === option ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
            {option === 'classic' ? 'Classic' : mode === 'voice' ? 'Voice Studio' : 'Draw Studio'}
          </button>
        ))}
      </div>
      <p className="text-[11px] leading-snug text-muted-foreground">
        {value === 'classic' ? 'Original arcade layout and gameplay, with shared reliability fixes.'
          : mode === 'voice' ? 'Guided listening, final-word checks and penalty-free speech retries.'
          : 'Writing guides, ink controls, undo and gentle retry feedback.'}
      </p>
    </fieldset>
  );
}
