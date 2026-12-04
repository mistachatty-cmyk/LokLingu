import { getEquippedCompanion } from '@/hooks/use-celebration';
import { getCompanionKit } from '@/lib/companions';

export interface WorldCoach { name:string; approach:string; }
/** Advisory only: never grants tokens, modifies correctness, or changes companion perks. */
export function getWorldCoach(): WorldCoach {
  try {
    const id=getEquippedCompanion();
    const kit=id?getCompanionKit(id):null;
    if(kit)return {name:kit.name,approach:kit.pacing?'Listen slowly, then break the phrase into smaller parts.':kit.glowOnStreak?'Focus on one phrase at a time. Replay it when you want to build confidence.':kit.shield?'A mistake is a chance to learn. Take a breath, listen, and try again.':'Look for familiar words first, then read the rest of the phrase.'};
  } catch {}
  return {name:'Travel coach',approach:'Listen, notice familiar words, and try the phrase at your own pace.'};
}
