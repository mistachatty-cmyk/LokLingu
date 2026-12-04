const STORAGE_ONBOARDING_SEEN = 'lok-lingu-onboarding-seen';
export function setOnboardingComplete(): void {
  try { localStorage.setItem(STORAGE_ONBOARDING_SEEN, 'true'); } catch { /* tour remains usable without storage */ }
}
export function onboardingComplete(): boolean {
  try { return localStorage.getItem(STORAGE_ONBOARDING_SEEN) === 'true'; } catch { return false; }
}
