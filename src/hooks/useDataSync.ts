import { useState, useEffect, useCallback } from 'react';

// Hook that re-renders when localStorage changes
export function useDataSync(keys?: string[]) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!keys || keys.includes(detail?.key)) {
        setTick(t => t + 1);
      }
    };
    window.addEventListener('reloop-data-change', handler);
    // Also listen to storage events from other tabs
    const storageHandler = () => setTick(t => t + 1);
    window.addEventListener('storage', storageHandler);
    return () => {
      window.removeEventListener('reloop-data-change', handler);
      window.removeEventListener('storage', storageHandler);
    };
  }, [keys]);

  const refresh = useCallback(() => setTick(t => t + 1), []);
  return { refresh };
}
