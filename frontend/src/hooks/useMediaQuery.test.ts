import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { mockMatchMedia } from '../test/mockMatchMedia';
import { useMediaQuery } from './useMediaQuery';

describe('useMediaQuery', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it('returns false when window.matchMedia does not exist', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: undefined,
    });

    const { result } = renderHook(() => useMediaQuery('(max-width: 639px)'));
    expect(result.current).toBe(false);
  });

  it('returns the initial matches value', () => {
    const mmTrue = mockMatchMedia(true);
    const { result: r1, unmount: u1 } = renderHook(() =>
      useMediaQuery('(max-width: 639px)')
    );
    expect(r1.current).toBe(true);
    u1();
    mmTrue.restore();

    const mmFalse = mockMatchMedia(false);
    const { result: r2 } = renderHook(() =>
      useMediaQuery('(max-width: 639px)')
    );
    expect(r2.current).toBe(false);
    mmFalse.restore();
  });

  it('updates when the change event fires', () => {
    const mm = mockMatchMedia(false);
    const { result } = renderHook(() => useMediaQuery('(max-width: 639px)'));
    expect(result.current).toBe(false);

    act(() => {
      mm.setMatches(true);
    });
    expect(result.current).toBe(true);

    act(() => {
      mm.setMatches(false);
    });
    expect(result.current).toBe(false);
  });

  it('removes its listener on unmount', () => {
    const mm = mockMatchMedia(true);
    const { unmount } = renderHook(() => useMediaQuery('(max-width: 639px)'));
    expect(mm.getListenerCount()).toBe(1);

    unmount();
    expect(mm.getListenerCount()).toBe(0);
  });
});
