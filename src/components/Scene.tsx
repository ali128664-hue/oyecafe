import { useRef, type CSSProperties } from 'react';
import { CAFE } from '../config';
import { useOpenNow } from '../hooks/useOpenNow';
import { useScene } from '../hooks/useScene';
import { hourLabel, hoursText } from '../lib/hours';
import { INGREDIENTS, NAME_X, STACK_TOP, WINDOW } from '../lib/ingredients';
import { TALL, WIDE } from '../lib/letters';
import { itemOf, priceOf, rupees } from '../lib/order';

const PRODUCT = 'dp';
const Img = ({ name, className }: { name: string; className: string }) => (
  <img src={`./images/${name}.webp`} alt="" className={className} draggable={false} />
);

const u = (n: number) => `calc(${n.toFixed(1)} * var(--u))`;
/** Chai ki cheezein aur (ruki hui tasveer mein) un ke naam. */
const Stack = () => (
  <div
    className="stack"
    style={{ top: u(WINDOW.top - 690), height: u(WINDOW.height), clipPath: WINDOW.clip }}
  >
    {INGREDIENTS.map((p) => (
      <img
        key={p.id}
        src={`./images/in-${p.id}.webp`}
        alt=""
        draggable={false}
        style={{ left: u(p.x), top: u(p.y - WINDOW.top), width: u(p.w) }}
      />
    ))}
  </div>
);

export function Scene() {
  const root = useRef<HTMLDivElement>(null);
  useScene(root);
  const open = useOpenNow();
  const status =
    open === null
      ? `Roz ${hoursText}`
      : open
        ? `Abhi khula hai, ${hourLabel(CAFE.closeHour)} tak`
        : `Abhi band hai, ${hourLabel(CAFE.openHour)} par khulega`;
  const line = itemOf(PRODUCT)?.note;

  return (
    <>
      <div className="track" ref={root} id="top">
        <header className="hero">
          <picture className="wall">
            <source media="(min-aspect-ratio: 1/1)" srcSet="./images/scene-wall-wide.webp" />
            <img src="./images/scene-wall-tall.webp" alt="" />
          </picture>
          <svg className="name one" viewBox={WIDE.box} aria-hidden="true">
            <path d={WIDE.path} />
          </svg>
          <svg className="name two" viewBox={TALL.box} aria-hidden="true">
            <path d={TALL.path} />
          </svg>
          <div className="rig">
            <picture className="table">
              <source media="(min-aspect-ratio: 1/1)" srcSet="./images/scene-table-wide.webp" />
              <img src="./images/scene-table-tall.webp" alt="" />
            </picture>
            <img
              src="./images/cup-whole.webp"
              alt="Doodh patti ka cup aur saucer"
              className="whole"
              fetchPriority="high"
              draggable={false}
            />
            <Stack />
          </div>
          <div className="dusk" />
          <div className="dusk low" />
          <div className="near" aria-hidden="true">
            <Img name="near-elaichi" className="n1" />
            <Img name="near-patti" className="n2" />
            <Img name="near-pod" className="n3" />
            <Img name="near-pod2" className="n4" />
          </div>
          <div className="tags" aria-hidden="true">
            {INGREDIENTS.map((p) => (
              <span key={p.id}>
                <i />
                <b>{p.name}</b>
              </span>
            ))}
          </div>
          <p className="closeline">{line}</p>
          <div className="row">
            <div className="say">
              <h1>Oye! Chai pi li?</h1>
              <span className={open ? 'live on' : 'live'}>{status}</span>
            </div>
            <p className="about">
              Garam paratha aur karak chai, Lahore ke hostel, uni aur gharon ke liye. Subah ke
              nashtay se raat gaye tak.
            </p>
            <div className="buy">
              <span className="cost num">{rupees(priceOf(PRODUCT))}</span>
              <a className="btn main" href="#deals">
                Deals dekho
              </a>
              <a className="btn alt" href="#budget">
                Budget se chuno
              </a>
            </div>
          </div>
        </header>
      </div>

      {/* Reduced motion ya bohat chhoti window: wahi cheez aik ruki hui tasveer mein */}
      <section className="still">
        <p>{line}</p>
        <figure
          style={{ height: u(1370 - STACK_TOP), '--sky': u(700 - STACK_TOP) } as CSSProperties}
        >
          <Img name="scene-table-wide" className="table" />
          <div className="rest">
            <Img name="cup-whole" className="whole" />
            <Stack />
            {INGREDIENTS.map((p) => (
              <span
                key={p.id}
                style={{
                  left: u(p.x + p.w + 14),
                  top: u(p.y + p.h / 2 - 690),
                  width: u(NAME_X - p.x - p.w - 14),
                }}
              >
                <i />
                <b>{p.name}</b>
              </span>
            ))}
          </div>
        </figure>
      </section>

      <div className="facts">
        <div>
          <span>Roz {hoursText}</span>
          <span>{CAFE.area}</span>
          <span>Hostel gate tak delivery, {rupees(CAFE.deliveryFee)}</span>
        </div>
      </div>
    </>
  );
}
