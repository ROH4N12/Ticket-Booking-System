import { useEffect, useState } from 'react';

/** Return current Date, refreshing every 30s unless a fixed override is injected. */
export function useNow(overrideNow?: Date): Date {
  const [now, setNow] = useState<Date>(() => overrideNow ?? new Date());

  useEffect(() => {
    if (overrideNow) {
      return;
    }

    const timer = setInterval(() => {
      setNow(new Date());
    }, 30_000);

    return () => {
      clearInterval(timer);
    };
  }, [overrideNow]);

  return overrideNow ?? now;
}
