# Oye! Cafe

React 19, TypeScript aur Vite. PWA hai: phone par install hoti hai aur baghair net ke bhi khulti hai.

## Sirf live karna hai

`dist` folder ke **andar ki saari files** hosting par daal dein (Netlify Drop, cPanel `public_html`, Vercel, kuch bhi).
HTTPS zaroori hai, warna Install ka button nahi aata.
`dist/index.html` par double click se app nahi chalti. Computer par dekhne ke liye neeche wala tareeqa hai.

## Computer par chalana

Node.js 22 ya naya chahiye (nodejs.org, LTS).

```
npm install
npm run dev       # http://localhost:5173
npm test          # order, deals aur hisaab ke tests
npm run build     # naya dist folder
npm run preview   # dist ko asli ki tarah dekhna
```

## Kya kahan hai

| Kaam                                   | File                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------- |
| Rates, menu, deals, number, timings    | `src/config.ts`                                                            |
| Order, total, hisaab, WhatsApp message | `src/lib/order.ts`                                                         |
| Popups                                 | `src/components/Popups.tsx`, waqt wali deals `src/config.ts` mein `PROMOS` |
| Page ke hisse                          | `src/components/`                                                          |
| Rang aur design                        | `src/styles/site.css`                                                      |
| Photos                                 | `public/images/` (WebP, naam wahi rakhein)                                 |
| App ka naam aur icon                   | `vite.config.ts`, `public/icon-*.png`                                      |

`src/config.ts` badalne ke baad `npm run build` chalayein aur naya `dist` upload karein.

## Live se pehle

1. `src/config.ts` mein asli rates, deals, jagah, timings aur delivery.
2. `IS_DRAFT = false`, is se "sample" wali lines hat jati hain.
3. Domain ho to `siteUrl` likhein, Google aur WhatsApp share ke liye.

## Table ke QR

Link ke aakhir mein `#table-1`, `#table-2`: `https://domain/#table-1`
