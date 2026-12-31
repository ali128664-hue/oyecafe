import { useAtTop } from '../hooks/useAtTop';
import { useOrder } from '../hooks/useOrder';
import { countOf } from '../lib/order';
import { Photo } from './Photo';

export function Header() {
  const { basket, table, setSheet } = useOrder();
  const atTop = useAtTop();
  const count = countOf(basket);
  return (
    <nav className={!table && atTop ? 'nav over' : 'nav'} aria-label="Main">
      <div>
        <a className="logo" href="#top">
          <Photo name="logo" alt="Oye! Cafe" width={652} height={269} eager />
          <span className="ur" lang="ur" dir="rtl">
            اوئے کیفے
          </span>
        </a>
        <a className="l" href="#deals">
          Deals
        </a>
        <a className="l" href="#menu">
          Menu
        </a>
        <a className="l" href="#hisaab">
          Hisaab
        </a>
        {!table && (
          <a className="l" href="#sawal">
            Sawal
          </a>
        )}
        {!table && (
          <a className="l" href="#pata">
            Location
          </a>
        )}
        <button className="btn" aria-haspopup="dialog" onClick={() => setSheet({ kind: 'cart' })}>
          Order{count > 0 && ` (${count})`}
        </button>
      </div>
    </nav>
  );
}
