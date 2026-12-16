# Quick Invoice

A minimal, installable invoicing web app (PWA) for small sellers. No build step, no dependencies, one `index.html`.

- Tap saved items, change the price per customer, search large catalogues
- Branded invoice (logo, colour, bank details), sent via WhatsApp
- Mark as paid with confirmation, paid and unpaid totals
- Data is stored in the browser (`localStorage`, key `qi1`) with a copy/restore backup in Settings
- Installable on a phone home screen, works offline after the first visit

## Files
- `index.html`: the whole app (HTML, CSS, JS)
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`: install-to-home-screen
- `sw.js`: service worker (network first, offline fallback)
- `vercel.json`: header tweaks only

## Run locally
    npx serve .

## Deploy (Vercel)
Static site. Framework preset: **Other**. Build command: none. Output directory: `.` (root).
Name the project `quickinvoice` to get `https://quickinvoice.vercel.app` (if the name is taken, Vercel will say so).

## Updating after you deploy
Change `index.html`, bump `V` in `sw.js` (for example `quickinvoice-v2`), push. Vercel redeploys on every push.

## Known limits
- Data lives on one phone. There are no accounts or cloud sync yet.
- No one-tap PDF download yet. Use **Print / Save as PDF** on the invoice screen (A4 print layout); WhatsApp still sends plain text.
- Vercel's free Hobby plan is for non-commercial personal use only. Move to a paid plan or another host before charging customers.
