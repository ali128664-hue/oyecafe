import { useEffect, useState } from 'react';
import { isOpenAt, lahoreHour } from '../lib/hours';

/** null = abhi pata nahi (server par), phir har minute check. */
export function useOpenNow() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => setOpen(isOpenAt(lahoreHour()));
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);
  return open;
}
