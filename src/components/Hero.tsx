import { CAFE } from '../config';
import { useOpenNow } from '../hooks/useOpenNow';
import { hourLabel, hoursText } from '../lib/hours';
import { rupees } from '../lib/order';

export function Hero() {
  const open = useOpenNow();
  const status =
    open === null
      ? `Roz ${hoursText}`
      : open
        ? `Abhi khula hai, ${hourLabel(CAFE.closeHour)} tak`
        : `Abhi band hai, ${hourLabel(CAFE.openHour)} par khulega`;
  return (
    <>
      <header className="hero" id="top">
        <picture>
          <source
            media="(min-aspect-ratio: 1/1)"
            srcSet="./images/hero-wide.webp"
            width={2900}
            height={1950}
          />
          <img
            src="./images/hero-tall.webp"
            alt="Lakri ki mez par doodh patti ka cup"
            width={1600}
            height={2400}
            fetchPriority="high"
          />
        </picture>
        <div>
          <span className={open ? 'live on' : 'live'}>{status}</span>
          <h1>Oye! Chai pi li?</h1>
          <p>
            Garam paratha aur karak chai, Lahore ke hostel, uni aur gharon ke liye. Subah ke nashtay
            se raat gaye tak.
          </p>
          <div className="b">
            <a className="btn" href="#deals">
              Deals dekho
            </a>
            <a className="btn alt" href="#budget">
              Budget se chuno
            </a>
          </div>
        </div>
      </header>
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
