import { useEffect, useState } from 'react';

const KEY = 'oye-table';

/** Table ke QR ka link #table-7 par khatam hota hai. Tab band hone tak table yaad rehta hai. */
export function useTable() {
  const [table, setTable] = useState('');

  useEffect(() => {
    const read = () => {
      const match = /^#table-(\d{1,3})$/.exec(location.hash);
      try {
        if (match) sessionStorage.setItem(KEY, String(Number(match[1])));
        setTable(match ? String(Number(match[1])) : (sessionStorage.getItem(KEY) ?? ''));
      } catch {
        if (match) setTable(String(Number(match[1])));
      }
      if (match) scrollTo(0, 0);
    };
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);

  return table;
}
