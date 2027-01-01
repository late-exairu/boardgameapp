import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hasSeenOnboarding, markOnboardingSeen, ONBOARDING_STEPS, parseStep } from './onboarding';

describe('parseStep', () => {
  it('accepts 1..3 and falls back to the first step for anything else', () => {
    expect(ONBOARDING_STEPS).toHaveLength(3);
    expect(parseStep('1')).toBe(1);
    expect(parseStep('3')).toBe(3);
    for (const bad of [undefined, '', '0', '4', '2.5', 'abc']) expect(parseStep(bad)).toBe(1);
  });
});

describe('onboarding seen flag', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('is false for a first-time visitor and true once marked', () => {
    expect(hasSeenOnboarding()).toBe(false);
    markOnboardingSeen();
    expect(hasSeenOnboarding()).toBe(true);
  });
});
