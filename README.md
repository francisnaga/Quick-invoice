# Quick Invoice

A minimal, installable invoicing web app (PWA) for small sellers. No build step, no framework, one `index.html`.

- Tap saved items, change the price per customer, repeat a customer's last order
- Branded invoice (logo, colour, bank details) shared as an image on WhatsApp, or sent as text
- Overdue invoices surface first, with a one-tap payment reminder
- Mark as paid with confirmation, paid and unpaid totals
- Data is stored on the phone (`localStorage`, key `qi1`). Save a backup file or copy the backup text from Settings
- Installable on a phone home screen, works offline after the first visit
- Accessible: keyboard and screen reader friendly, WCAG AA contrast in light and dark

## Files
- `index.html`: the whole app (HTML, CSS, JS)
- `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`: install to home screen
- `logo/`: SVG logo (mark, mono, favicon, maskable, lockups)
- `fonts/`: Geist (variable), a ₦ glyph subset and Cormorant Garamond (invoice title and business name), all SIL OFL, hosted so the app works offline
- `sw.js`: service worker (network first, offline fallback)
- `vercel.json`: headers only
- `DESIGN.md`: design system, tokens, components, accessibility and copy rules
- `tools/`: scripts that regenerate the logo and icons (development only, not deployed)

## Run locally
    npx serve .

## Deploy (Vercel)
Static site. Framework preset: **Other**. Build command: none. Output directory: `.` (root). Vercel redeploys on every push to `main`.

## Updating after you deploy
Change `index.html`. If you add files that should work offline, add them to `CORE` in `sw.js` and bump `V` (for example `quickinvoice-v3`).

## Known limits
- Data lives on one phone. There are no accounts or cloud sync yet. Save a backup file now and then.
- Sharing the invoice image needs a browser with file sharing (Chrome and Safari on phones). On desktop it downloads the image instead.
- Vercel's free Hobby plan is for non-commercial personal use only. Move to a paid plan or another host before charging customers.
