import { useEffect, useRef } from 'react';

export function useDebouncedAutosave(callback: () => void, delayMs: number, deps: unknown[]) {
  const timerRef = useRef<number | undefined>();

  useEffect(() => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => callback(), delayMs);
    return () => window.clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
