import { useEffect, useState } from 'react';

/** useState jo phone mein bhi save rehta hai. Pehla render hamesha `initial` se, taake prerender se match kare. */
export function useStored<T>(key: string, initial: T, clean: (v: T) => T = (v) => v) {
  const [value, setValue] = useState(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setValue(clean(JSON.parse(raw) as T));
    } catch {
      // Storage band ho to app phir bhi chalti hai.
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }, [key, loaded, value]);

  return [value, setValue] as const;
}
