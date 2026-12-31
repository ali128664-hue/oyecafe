import { useEffect, useState } from 'react';

/** Jab tak scene screen par ruka hua hai menu usi par baithta hai, chalne lage to patti ban jata hai. */
export function useAtTop() {
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const read = () => {
      const top = document.querySelector('.hero')?.getBoundingClientRect().top;
      setAtTop(top !== undefined && top > -2);
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, []);
  return atTop;
}
