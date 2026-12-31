import { useRef } from 'react';
import { CAFE, IS_DRAFT } from '../config';
import { useProgress } from '../hooks/useScroll';
import { hoursText } from '../lib/hours';
import { whatsappLink } from '../lib/order';

const phone = `+${CAFE.whatsapp.replace(/^(92)(\d{3})(\d+)$/, '$1 $2 $3')}`;
const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Oye Cafe ${CAFE.area}`)}`;

/** Page ke aakhir mein wahi cup, garam. */
function Last() {
  const ref = useRef<HTMLDivElement>(null);
  useProgress(ref, 0.45);
  return (
    <div className="last" ref={ref} aria-hidden="true">
      <img className="mez" src="./images/scene-table-wide.webp" alt="" loading="lazy" />
      <span className="steam">
        <i />
        <i />
        <i />
      </span>
      <img className="cup" src="./images/cup-whole.webp" alt="" loading="lazy" />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="end dark" id="pata">
      <Last />
      <div className="wrap">
        <div>
          <h2>Oye, aa jao! Chai rakhi hai</h2>
          <dl>
            <div>
              <dt>Jagah</dt>
              <dd>{CAFE.area}</dd>
            </div>
            <div>
              <dt>Roz</dt>
              <dd>{hoursText}</dd>
            </div>
            <div>
              <dt>WhatsApp</dt>
              <dd>
                <a href={whatsappLink(`Assalam o alaikum ${CAFE.name}`, CAFE.whatsapp)}>{phone}</a>
              </dd>
            </div>
            {CAFE.instagram && (
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={`https://www.instagram.com/${CAFE.instagram}`}>@{CAFE.instagram}</a>
                </dd>
              </div>
            )}
          </dl>
          <a className="btn" href={mapUrl}>
            Map kholo
          </a>
        </div>
        <div>
          <h2>Hostel Captain</h2>
          <p>
            Apne hostel ke sab order aik sath WhatsApp par bhejo. Hum aik hi chakkar mein gate par
            pohancha denge, aur aap ka khana humari taraf se.
          </p>
          <a
            className="btn alt"
            href={whatsappLink(
              '🙋 *HOSTEL CAPTAIN*\nAssalam o alaikum, mujhe Captain banna hai.\n\n👤 Naam: \n🏠 Hostel: \n👥 Kitne log: ',
              CAFE.whatsapp,
            )}
          >
            Captain banna hai
          </a>
        </div>
        {IS_DRAFT && (
          <small>
            Draft: rates, deals, timings, delivery aur jagah sample hain. Khane ki tasveerein
            computer par bani hain, asli photos aani baqi hain.
          </small>
        )}
      </div>
    </footer>
  );
}
