import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { CAFE, MENU } from './config';

export const html = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );

const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

/** Google ke liye: Restaurant schema, canonical aur share image. */
export function head() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: CAFE.name,
    servesCuisine: 'Pakistani',
    address: CAFE.area,
    telephone: `+${CAFE.whatsapp}`,
    url: CAFE.siteUrl || undefined,
    openingHours: `Mo-Su ${hh(CAFE.openHour)}-${hh(CAFE.closeHour)}`,
    hasMenu: {
      '@type': 'Menu',
      hasMenuSection: MENU.map((s) => ({
        '@type': 'MenuSection',
        name: s.title,
        hasMenuItem: s.items.map((i) => ({
          '@type': 'MenuItem',
          name: i.name,
          offers: { '@type': 'Offer', price: i.price, priceCurrency: 'PKR' },
        })),
      })),
    },
  };
  const tags = [
    `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`,
  ];
  if (CAFE.siteUrl)
    tags.push(
      `<link rel="canonical" href="${CAFE.siteUrl}/" />`,
      `<meta property="og:url" content="${CAFE.siteUrl}/" />`,
      `<meta property="og:image" content="${CAFE.siteUrl}/share.jpg" />`,
    );
  return tags.join('\n    ');
}
