import collection from '../../assets/onboarding/collection@2x.png';
import logPlay from '../../assets/onboarding/log-play@2x.png';
import stats from '../../assets/onboarding/stats@2x.png';
import type { TranslationKey } from '../../web/i18n';

export interface OnboardingStep {
  /** Illustration cut from the 2x design export (1.0a–c). */
  image: string;
  title: TranslationKey;
  text: TranslationKey;
}

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  { image: collection, title: 'onboarding.collection.title', text: 'onboarding.collection.text' },
  { image: logPlay, title: 'onboarding.logPlay.title', text: 'onboarding.logPlay.text' },
  { image: stats, title: 'onboarding.stats.title', text: 'onboarding.stats.text' },
];

const SEEN_KEY = 'turnmemo.onboardingSeen';

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Shown once per browser: first-time guests see it before the Welcome screen. */
export function hasSeenOnboarding(): boolean {
  return storage()?.getItem(SEEN_KEY) === '1';
}

export function markOnboardingSeen(): void {
  storage()?.setItem(SEEN_KEY, '1');
}

/** 1-based step from the URL; anything invalid falls back to the first step. */
export function parseStep(value: string | undefined): number {
  const step = Number(value);
  return Number.isInteger(step) && step >= 1 && step <= ONBOARDING_STEPS.length ? step : 1;
}
