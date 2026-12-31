import type { ReactNode } from 'react';
import { useOrder } from '../hooks/useOrder';
import { countOf } from '../lib/order';

const TABS: { href: string; label: string; icon: ReactNode }[] = [
  { href: '#deals', label: 'Deals', icon: <path d="M4 12V4h8l8 8-8 8zM8.500 8.500h.01" /> },
  {
    href: '#menu',
    label: 'Menu',
    icon: (
      <path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3v3M12.500 3v3" />
    ),
  },
  {
    href: '#hisaab',
    label: 'Hisaab',
    icon: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />,
  },
];

/** Phone par neeche app jaisi patti. */
export function TabBar() {
  const { basket, setSheet } = useOrder();
  const count = countOf(basket);
  return (
    <nav className="tabs" aria-label="App">
      {TABS.map((t) => (
        <a key={t.href} href={t.href}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {t.icon}
          </svg>
          {t.label}
        </a>
      ))}
      <button aria-haspopup="dialog" onClick={() => setSheet({ kind: 'cart' })}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
        Order
        {count > 0 && <b aria-label={`${count} cheezein`}>{count}</b>}
      </button>
    </nav>
  );
}
