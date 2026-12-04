/** Independent opt-in variants; old players retain Classic automatically. */
export type PlayMode = 'voice' | 'draw';
export type Experience = 'classic' | 'enhanced';
const key = (mode: PlayMode) => `lok-lingu-${mode}-experience`;
export function getExperience(mode: PlayMode): Experience {
  try { return localStorage.getItem(key(mode)) === 'enhanced' ? 'enhanced' : 'classic'; }
  catch { return 'classic'; }
}
export function setExperience(mode: PlayMode, experience: Experience): void {
  localStorage.setItem(key(mode), experience);
}
