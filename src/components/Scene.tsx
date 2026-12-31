import { useRef } from 'react';
import { CAFE } from '../config';
import { useOpenNow } from '../hooks/useOpenNow';
import { useScene } from '../hooks/useScene';
import { hourLabel, hoursText } from '../lib/hours';
import { TALL, WIDE } from '../lib/letters';
import { itemOf, priceOf, rupees } from '../lib/order';

const PRODUCT = 'dp';
const Img = ({ name, className }: { name: string; className: string }) => (
  <img src={`./images/${name}.webp`} alt="" className={className} draggable={false} />
);

/** Jo hisse tasveer mein waqai hain, upar se neeche. */
const PARTS = [
  { id: 'chai', name: 'Doodh patti' },
  { id: 'cup', name: 'Cup' },
  { id: 'saucer', name: 'Saucer' },
];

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
            <div className="parts">
              <Img name="part-saucer" className="saucer" />
              <Img name="part-cup" className="cup" />
              <Img name="part-chai" className="chai" />
            </div>
            <img
              src="./images/cup-whole.webp"
              alt="Doodh patti ka cup aur saucer"
              className="whole"
              fetchPriority="high"
              draggable={false}
            />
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
            {PARTS.map((p) => (
              <span key={p.id} data-part={p.id}>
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
        <figure>
          <Img name="scene-table-wide" className="table" />
          {PARTS.map((p) => <Img key={p.id} name={`part-${p.id}`} className={p.id} />).reverse()}
          {PARTS.map((p) => (
            <span key={p.id} data-part={p.id}>
              <i />
              <b>{p.name}</b>
            </span>
          ))}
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
