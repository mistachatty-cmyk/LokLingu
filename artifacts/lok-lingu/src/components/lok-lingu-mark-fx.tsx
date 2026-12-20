import { useEffect } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { LokLinguMark } from '@/components/lok-lingu-mark';

/**
 * Animated Lok Lingu mark. Additive: it sits beside the existing LOK LINGU
 * wordmark and never replaces it. Spins in on load, floats, blinks, pulses the
 * keyhole and glows; tap or click to spin it again. All loops stop for
 * prefers-reduced-motion (the mark stays still, tap does nothing visual).
 * Motion for React owns the transforms here; CSS owns blink, keyhole and glow
 * (different elements, so no engine fights another).
 */
export function LokLinguMarkFx({ className = 'w-14 h-14' }: { className?: string }) {
  const reduce = useReducedMotion();
  const controls = useAnimationControls();

  useEffect(() => {
    if (reduce) return;
    controls.set({ rotateY: -200, scale: 0.5, opacity: 0 });
    controls.start({
      rotateY: 0,
      scale: 1,
      opacity: 1,
      transition: { duration: 1, ease: [0.2, 0.8, 0.2, 1] },
    });
  }, [controls, reduce]);

  const spin = () => {
    if (reduce) return;
    controls.start({
      rotateY: [0, 360],
      scale: [1, 1.14, 1],
      transition: { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] },
    });
  };

  return (
    <motion.div
      className="lok-fx relative"
      style={{ perspective: 600 }}
      animate={reduce ? undefined : { y: [0, -4, 0] }}
      transition={reduce ? undefined : { duration: 4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <span aria-hidden className="lok-mark-glow absolute inset-0 rounded-full" />
      <button
        type="button"
        onClick={spin}
        aria-label="Spin the Lok Lingu owl"
        className="relative block cursor-pointer bg-transparent border-0 p-0"
      >
        <motion.div animate={controls}>
          <LokLinguMark className={`${className} text-foreground select-none`} />
        </motion.div>
      </button>
    </motion.div>
  );
}
