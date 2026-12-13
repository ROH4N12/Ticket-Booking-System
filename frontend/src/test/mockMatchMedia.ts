import { vi } from 'vitest';

export interface MockMatchMediaController {
  setMatches: (next: boolean) => void;
  getListenerCount: () => number;
  restore: () => void;
}

/** Replace window.matchMedia with a controllable fake for responsive tests. */
export function mockMatchMedia(initialMatches = false): MockMatchMediaController {
  const original = window.matchMedia;
  let currentMatches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const fakeMatchMedia = vi.fn((query: string) => ({
    get matches() {
      return currentMatches;
    },
    media: query,
    onchange: null,
    addEventListener: vi.fn(
      (type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === 'change' && typeof listener === 'function') {
          listeners.add(listener as (event: MediaQueryListEvent) => void);
        }
      }
    ),
    removeEventListener: vi.fn(
      (type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === 'change' && typeof listener === 'function') {
          listeners.delete(listener as (event: MediaQueryListEvent) => void);
        }
      }
    ),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  }));

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: fakeMatchMedia,
  });

  return {
    setMatches(next: boolean) {
      currentMatches = next;
      const event = { matches: next } as MediaQueryListEvent;
      for (const listener of Array.from(listeners)) {
        listener(event);
      }
    },
    getListenerCount() {
      return listeners.size;
    },
    restore() {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: original,
      });
    },
  };
}
