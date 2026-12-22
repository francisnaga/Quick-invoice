# Quick Invoice

A minimal, installable invoicing web app (PWA) for small sellers. No build step, no framework, one `index.html`.

- Tap saved items, change the price per customer, repeat a customer's last order
- Branded invoice (logo, colour, bank details) shared as an image on WhatsApp, or sent as text
- Overdue invoices surface first, with a one-tap payment reminder
- Mark as paid with confirmation, paid and unpaid totals
- Email and password accounts: sign in on any phone and carry on where you left off. Works offline and syncs when back online
- Data is kept on the phone first (`localStorage`, key `qi1`) and synced to the account in the background. Backup file and copy-text backup are still in Settings
- Installable on a phone home screen, works offline after the first visit
- Accessible: keyboard and screen reader friendly, WCAG AA contrast in light and dark

## Files
- `index.html`: the whole app (HTML, CSS, JS)
- `sync.js`: sign in, sign up, password reset and workspace storage over plain `fetch` (no SDK)
- `supabase/migrations/`: the database table and security rules
- `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`: install to home screen
- `logo/`: SVG logo (mark, mono, favicon, maskable, lockups)
- `fonts/`: Geist (variable), a ₦ glyph subset and Cormorant Garamond (invoice title and business name), all SIL OFL, hosted so the app works offline
- `sw.js`: service worker (network first, offline fallback)
- `vercel.json`: headers only
- `DESIGN.md`: design system, tokens, components, accessibility and copy rules
- `tools/`: scripts that regenerate the logo and icons (development only, not deployed)

## Accounts and sync (Supabase)
Each account has one small row in `public.workspaces`: a plain-data copy of that business's records (invoices, items, business details) plus the logo in its own column. No invoice images or PDFs are ever stored; the picture you share is drawn on the phone at the moment you tap Send. Row-level security means a signed-in user can only read or change their own row. The project URL and publishable key in `sync.js` are public by design; the security rules are what protect the data.

One-time setup in the Supabase dashboard:
1. Run the files in `supabase/migrations/` in order (already applied to the Quick-invoice project).
2. **Authentication, URL Configuration**: set **Site URL** to the live address (for example `https://quickinvoice.vercel.app`) and add it under **Redirect URLs**. Confirmation and password-reset emails link back to it.
3. **Authentication, Sign In / Providers, Email**: decide whether **Confirm email** stays on. On is safer (people cannot sign up with someone else's address); off means sign-up logs people straight in.
4. **Authentication, SMTP**: Supabase's built-in email sender is limited to a few emails an hour and is meant for testing. Add your own SMTP provider (Resend, Brevo, Postmark and similar) before real customers sign up.
5. Update the Content-Security-Policy `connect-src` in `vercel.json` if the project URL ever changes.

Keeping database use light: an edit is sent about 5 seconds after the last change (or straight away when you leave the app) as one request, with no download first. When nothing has changed, the app only asks for the version number. The logo is sent only when it changes. Network calls give up after 20 seconds so a bad connection never leaves the app spinning.

How sync works: every invoice and item records when it was last edited, and deletions leave a small marker. When two phones have different copies they are merged record by record (newest edit wins), so two phones never overwrite each other. Saves use a version number, so a save only lands if nobody else saved first; otherwise the app re-reads, merges and tries again.

## Run locally
    npx serve .

## Deploy (Vercel)
Static site. Framework preset: **Other**. Build command: none. Output directory: `.` (root). Vercel redeploys on every push to `main`.

## Updating after you deploy
Change `index.html`. If you add files that should work offline, add them to `CORE` in `sw.js` and bump `V` (for example `quickinvoice-v3`).

## Part payments

Customers often pay in instalments. On an invoice, tap Record part payment (or Record payment once one has been made), enter the amount and the date. The invoice shows what has been paid and the balance still due, the shared picture and message show the balance, and Home counts only what is still owed. Remove a payment if it was entered by mistake. Paying the rest turns the invoice into a receipt.

## Drafts

If the phone closes the app while you are making an invoice, Home offers to continue it (kept on this phone for 7 days, never sent to the database).

## Known limits
- Two phones that create an invoice offline at the same time can end up with the same invoice number. Both invoices are kept, but the numbers are not renumbered automatically.
- Clocks decide "newest edit wins", so a phone with a badly wrong clock can win a conflict it should not.
- There is no in-app account deletion or change-password screen yet. Use Forgot your password on the sign-in screen.
- Signing out removes the invoices from that phone (they stay in the account). Anything not yet synced is lost, and the app warns first.
- Sharing the invoice image needs a browser with file sharing (Chrome and Safari on phones). On desktop it downloads the image instead.
- Vercel's free Hobby plan is for non-commercial personal use only. Move to a paid plan or another host before charging customers.
