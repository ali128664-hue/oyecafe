import { CAFE } from '../config';
import { useOpenNow } from '../hooks/useOpenNow';
import { hourLabel, hoursText } from '../lib/hours';
import { rupees } from '../lib/order';
import { Photo } from './Photo';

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
        <Photo
          name="hero"
          alt="Doodh patti ka cup, garam lachha parathay aur kettle"
          width={1254}
          height={1254}
          eager
        />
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
