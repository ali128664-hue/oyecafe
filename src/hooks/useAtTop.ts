import { useEffect, useState } from 'react';

/** Page bilkul upar ho to menu tasveer par baithta hai, scroll hote hi safaid patti ban jata hai. */
export function useAtTop() {
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const read = () => setAtTop(scrollY < 12);
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, []);
  return atTop;
}
