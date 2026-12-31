import { MENU } from '../config';
import { useOrder } from '../hooks/useOrder';
import { Photo } from './Photo';
import { Spin } from './Spin';

export function Menu() {
  const { basket, change, setSheet } = useOrder();
  return (
    <section className="menu" id="menu">
      <div className="wrap">
        <div>
          <h2>Menu</h2>
          <div className="jump">
            {MENU.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.title}
              </a>
            ))}
            <a href="#deals">Deals</a>
          </div>
          <div className="cols">
            {MENU.map((section) => (
              <div className="grp" id={section.id} key={section.id}>
                {section.id === 'paratha' ? (
                  <Spin />
                ) : (
                  <div className="ph" data-tilt data-one={section.images.length === 1 || undefined}>
                    {section.images.map((name) => (
                      <Photo
                        key={name}
                        name={`dish-${name}`}
                        alt={section.title}
                        width={900}
                        height={600}
                      />
                    ))}
                  </div>
                )}
                <h3>{section.title}</h3>
                {section.items.map((item) => (
                  <div key={item.id} className={item.soldOut ? 'it off' : 'it'}>
                    <button
                      className="info"
                      aria-haspopup="dialog"
                      onClick={() => setSheet({ kind: 'item', id: item.id })}
                    >
                      <b>{item.name}</b>
                      <small>{item.soldOut ? 'Aaj khatam' : item.note}</small>
                    </button>
                    <span className="p">{item.price}</span>
                    <div className="st">
                      <button
                        aria-label={`${item.name} kam karo`}
                        onClick={() => change(item.id, -1)}
                      >
                        −
                      </button>
                      <span>{basket[item.id] ?? 0}</span>
                      <button
                        aria-label={`${item.name} barhao`}
                        disabled={item.soldOut}
                        onClick={() => change(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
