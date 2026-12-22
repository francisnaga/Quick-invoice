# Quick Invoice: design system and handoff

One file, no build step. Everything below describes what is in `index.html`. If you change a token or a component, change it here too.

## Principles

1. **One memorable thing.** The big ₦ figure is the hero. Everything around it stays quiet.
2. **The customer sees the brand.** Setup asks for a logo and colour, so the shared invoice image uses both.
3. **Plain words.** Say what happens. Same word for the same action everywhere.
4. **Money records are safe.** Confirm before marking paid or deleting. Undo for items. Backups are one tap.
5. **Works on a cheap phone, offline.** No framework, fonts hosted with the app, service worker caches the shell.

## Logo

| File | Use |
|---|---|
| `logo/mark.svg` | Default mark. App icon, welcome screen, About. |
| `logo/mark-mono.svg` | One colour via `currentColor`. Stamps, print, single-colour backgrounds. |
| `logo/favicon.svg` | Simplified, heavier glyph for 16 to 32 px. |
| `logo/mark-maskable.svg` | Full-bleed square for Android maskable and iOS home screen icons. |
| `logo/lockup.svg`, `lockup-on-dark.svg` | Mark plus "Quick Invoice" wordmark, outlined from Geist Bold (no font needed). |

The mark is a clean cream invoice sheet with a folded corner, ledger lines, and an emerald confirmation seal nested inside an emerald squircle. Currency-agnostic and scalable across any business type.

- Clear space: one eighth of the mark's width on every side.
- Minimum size: 16 px for the favicon, 28 px tall for the lockup.
- Do not recolour the tile, rotate it, or add effects. Use `mark-mono.svg` for one-colour needs.
- Colours: tile gradient `#11805a` → `#074d35`, sheet `#ffffff`, fold `#bfe8d4`, seal `#0b6b4a`.
- Regenerate PNG icons via headless Chrome (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`).

## Tokens

Set on `:root`; dark values apply when `html[data-theme=dark]`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#f3f4f3` | `#0a0c0b` | Page |
| `--card` | `#ffffff` | `#141817` | Cards, dialogs, inputs on page |
| `--tx` | `#0e1110` | `#f1f3f2` | Text, primary button |
| `--mu` | `#5d6462` | `#98a19e` | Secondary text, placeholders |
| `--bd` | 10% ink | 13% light | Borders, dividers |
| `--ok` | `#16703f` | `#4cc38a` | Paid |
| `--bad` | `#c4271c` | `#ff7a6e` | Overdue, delete, errors |
| `--ac` | user colour | user colour | Brand bar, swatches, count badge |
| `--on-ac` | computed | computed | Text on `--ac` (white or ink, whichever contrasts more) |
| `--ac2` | computed | computed | Accent as text on the page (darkened or lightened until it reaches 4.5:1) |

Brand colour choices: Green `#0b6b4a`, Blue `#0071e3`, Ink `#1d1d1f`, Gold `#b8860b`, Rose `#c2185b`, Violet `#6d28d9`. Any colour stays readable because `--on-ac` and `--ac2` are computed in `accent()`.

**Type.** Geist (variable, 100 to 900), hosted in `/fonts`. Geist has no ₦ glyph, so `Naira-Variable.woff2` (a one-glyph Inter subset) covers U+20A6 through `unicode-range`. Numbers use tabular figures. The invoice sheet (and the shared image) also uses Cormorant Garamond: Bold for the business name, Medium Italic for the "Invoice" title and the footer note.

| Role | Size / weight | Tracking |
|---|---|---|
| Hero amount | 56 / 700 | -0.05em |
| Page title (h1) | 36 / 700 (34 in setup) | -0.04em |
| Invoice title | 40 / 700 | -0.05em |
| Section title (h2) | 20 / 700 | -0.02em |
| Body | 17 / 400 | -0.005em |
| Secondary | 15 / 400, 13 for small meta | none |
| Nav label, pill | 12 / 500 to 600 | none |

Minimum text size is 12 px.

**Spacing and shape.** Spacing steps 4, 8, 12, 16, 24, 32. Radii: inputs 12, cards and buttons 14, bars 18, dialogs 18, paper 10, pills and avatars full. Minimum touch target 44 × 44 px (checked in tests).

**Motion.** One 200 ms fade on load. Buttons scale to 0.98 on press. Everything is off under `prefers-reduced-motion`.

## Components

| Component | Variants | States | Notes |
|---|---|---|---|
| Button `.btn` | primary (ink), `.g` secondary, `.d` destructive, `.wa` WhatsApp, `.s` compact | default, pressed, focus-visible, disabled | Min height 52 (44 compact). Label is a verb plus the object. |
| Field | text, tel, number, date, search | default, focus (accent border and ring), invalid (red border, message below) | Always a visible label (or `.sr` label for search). Errors use `role="alert"`. |
| Segmented control `.seg` | 2 to 3 options | `aria-pressed` true/false | Used for filters and appearance. |
| Invoice row `.inv` | paid, overdue, unpaid | pressed | A `<button>`. Avatar, name, date and number, amount, status pill. |
| Item picker `.pick` | not added, added (count badge) | pressed | Whole row is the tap target. Label reads "Add Cups (pack), ₦1,500, 2 on this invoice". |
| Item row `.irow` | none | pressed | Opens the edit dialog. |
| Swatch `.sw` | six colours | `role="radio"`, `aria-checked`, arrow keys move selection | Selected ring uses text colour so it shows on any swatch and in dark mode. |
| Pill `.pill` | paid, overdue, unpaid | none | Colour is never the only signal; the word is always shown. |
| Dialog | confirm, edit item, restore | open, closing | Native `<dialog>`: focus trap, Esc closes, focus returns to the opener. Safe action is focused first. |
| Toast | message, message with Undo | visible 3.4 s (7 s with Undo) | In a `role="status"` live region. |
| Create bar `.bar` | none | default | Total on the left, one button on the right. 75 px tall. |
| Nudge card | backup, install (Android), install (iOS) | snoozed | At most one shows at a time on Home. |
| Invoice paper `.paper` | on screen, image | none | Brand colour bar, optional logo, business details, lines, totals, payment details, footer. |

## Screens (390 px reference, max content width 560 px)

| Screen | Layout | Edge cases |
|---|---|---|
| Welcome | Logo mark, title, one sentence, then **Create account** (primary) and **Sign in** (secondary) pinned to the bottom of the screen so they sit under the thumb. First screen for anyone who is not signed in. No bottom nav, so no space is reserved for it. | Existing local-only users see it too; their invoices upload when they create or sign in to an account. |
| Account screens | Create account, Sign in, Reset your password, Check your email, Choose a new password. Same `.ob` layout as setup: Back, h1, one sentence, fields, one primary button, quiet links. Password field has a Show/Hide toggle. | Errors say what to do and sit under the field (`role="alert"`). Wrong password, taken email, weak password, rate limit and offline each have their own message. Expired links land on Sign in with a toast. Check your email has **Resend email** (30 second pause between sends). |
| Setup | 4 steps with progress bar and live preview; Back (from step 2); Skip on optional steps. Runs only for a brand-new account, after sign-up. | Name is required (inline error, focus moves to the field). "Have a backup file? Restore it" on the first step. Signing in on a second phone skips setup because the business details come from the account. |
| Home (`Invoices`) | Title, hero summary card, overdue pill, month total, New invoice CTA, quiet nudge, filter with Unpaid count, search (4+ invoices), paginated list (30/page) | Empty list has a message per filter. Overdue sorts first under Unpaid and shows overdue days. Long names truncate with an ellipsis. |
| New invoice | Full-focus sheet (bottom nav hidden): top bar with Back & Clear, customer & number, recent customer chips, direct item entry card (item or service, qty, price each, optional save to catalog, smart item suggestions), selected lines with direct qty input, `-`/`+`, and live price override, optional saved items quick-add when present, extras, quick due-date chips, frosted create bar | Zero-catalog friction: works out of the box without saving items first (pending single item commits automatically on Create). Editing an item's usual price in Items syncs into uncustomized catalog lines. Supports editing existing invoices in place without burning numbers. |
| Invoice / Receipt | Back and status pill (shows overdue days when late), 1-row share dock (Send picture, Send text / Send receipt, Copy), editorial paper with 1-tap account copy (omitted on Paid receipts), mark paid or unpaid, Send payment reminder (overdue), Edit, Duplicate, Print / PDF, Delete | Paid invoices automatically switch to Receipt mode (`Receipt` heading, `PAID IN FULL`, paid date, no bank account block). Image is pre-rendered cleanly when opening. |
| Items | Add form, search, starter packs when empty, `+ New invoice` action, compact list, edit dialog | Duplicate item names blocked with clear guidance. Saving an updated item price keeps drafts synced unless manually overridden. Remove has Undo. |
| Settings | Preview, brand, contact, bank, currency & number prefix, footer, appearance, account (email, sync status with a Try again link only when a sync failed, Sign out), backup & CSV export, install, about | Custom colour is always readable. Backup shows invoice/item counts, storage size, and last backup date. 3 monochrome bottom tabs (`Invoices`, `Items`, `Settings`). |

**Shared invoice image.** 1080 px wide, height follows content, drawn on a canvas with the same layout as the on-screen paper. Shared through the Web Share API (WhatsApp appears in the share sheet). Where file sharing is not available (desktop), it downloads and the toast tells the user to attach it.

**Responsive.** Below 360 px nothing scrolls sideways. On wide screens the content is a centred 560 px column and the tab bar content is capped to the same width.

## Accessibility

Target: WCAG 2.1 AA. Measured in the test run:

- Contrast: every text pair at or above 4.5:1 in both themes (lowest 4.54). Placeholders use the secondary text colour at full opacity.
- Touch targets: none below 44 × 44.
- Labels: every field has a visible or screen-reader label. No clickable `<div>`s.
- Landmarks: one `<main>`, `<nav aria-label="Main">` with `aria-current="page"`, one `<h1>` per view.
- Focus: visible ring on everything; focus moves to the page title on view change; focus is kept when lists redraw; dialogs return focus.
- Page title updates per view.
- Text can zoom (no zoom lock). Layout holds at 320 px.

Keyboard: Tab follows reading order; Enter or Space activates; Esc closes dialogs; arrow keys move between colour swatches.

Still worth doing by hand: a pass with TalkBack on Android and VoiceOver on iOS.

## Copy rules

- Sentence case. Plain verbs. No exclamation marks.
- A button says what happens: "Create invoice", "Mark as paid", "Delete invoice". The toast repeats the verb: "Marked as paid".
- Confirmations name the thing and the consequence, and buttons are not "OK" and "Cancel": "Delete invoice #0002 for Chef Zee's Pancakes? This can't be undone." with "Delete invoice" and "Keep invoice".
- Errors say what to do: "Enter the customer's name to create this invoice."
- Empty states say how to start: "No invoices yet. Tap New invoice to create your first one."
- Use "colour", "customer", "item". Do not mix in "client" or "product".

## Behaviour that is easy to break

- Storage key `qi1` in `localStorage`. Data shape is in `defaults()`. Keep old fields when changing it.
- Sync keys: `qi-auth` (session, written by `sync.js`) and `qi-sync` (which account this phone's data belongs to). Signing in to a different account wipes the local copy first so two businesses never mix.
- Every invoice and item has `u` (last edit time), set automatically in `save()` by comparing with the previous copy. Deleted records leave a `tomb` entry for 90 days. `bizU` does the same for business details. Do not write to `S` and skip `save()`, or the edit will not sync.
- New ids come from `nextId()`: time plus a random tail, so two phones cannot hand out the same id. Never use `Date.now()` for an id.
- Part payments: an invoice keeps a list `pay` of `{id, a, d}` (amount, date) and `px`, the ids of removed payments. Paid amount, balance and the `paid`/`paidOn` fields are always worked out by `settle()`, never set by hand, so use `addPay()`/`rmPay()`/`setPaid()`. Money sums go through `r2()` to avoid rounding drift. `merge()` keeps payments from both phones (`mergePay()`: union by id, minus `px`), so two phones recording a payment at the same moment never lose one. A payment can't exceed the balance, and an edit can't push the total below what is paid. Old invoices saved as paid become one payment with id `m` when loaded. Status is Unpaid, Part paid, Overdue (any balance past due) or Paid; Home totals and the shared picture/text use the balance.
- Unfinished invoices: `storeDraft()` (from `render()`, when the app is hidden, and on `pagehide`) keeps the new-invoice draft in `localStorage` key `qi-draft` as `{uid,t,d}`; `restoreDraft()` runs before the first render and ignores drafts from another account, older than 7 days, or with unknown items. Home shows an "Unfinished invoice" card first in `nudge()`. `wipeLocal()` removes it. Editing an existing invoice is never saved as a draft.
- Sync pill: `#syncpill` on Home is filled by `pillHtml()` from `setSt()` without re-rendering. It shows only when offline (text) or when sync failed (a 44 px button that retries). Nothing shows when all is well.
- Confirm dialogs: `confirmBox()` splits the message at the first `? ` into a heading and a normal-weight explanation, so write messages as "Question? Explanation.".
- The phone's Back button: the app is one page, so `syncBack()` (called from `render()`) keeps exactly one extra history entry while you are on a sub-screen, and `backAction()` says what Back does there (invoice to list, edit to invoice, setup step to previous step, auth screen to welcome). A dialog closes first. If you add a screen, add it to `backAction()` or Back will close the app from it.
- Sync is quiet by design: saves are batched (5 s), the logo travels on its own, and an idle app only checks the version. Keep it that way; do not add manual sync buttons or polling.
- Accent text colour (`--ac2`) is computed against the lightest and darkest surfaces it can sit on, including accent-tinted chips, so it stays at 4.5:1 or better.
- Theme, snooze flags and last-backup time are per phone and are not uploaded.
- The Content-Security-Policy in `vercel.json` allows `connect-src` to the Supabase project only. Any new outside host must be added there.
- Passwords are never stored by the app. Only the session token is kept, in `qi-auth`.- Dates use the local day, not UTC (Lagos is UTC+1; UTC dates were wrong after midnight).
- After changing `index.html`, bump `V` in `sw.js` if you add precached files.
- Fonts are cached for a year; rename the file if you replace one.

## Invoice sheet (editorial cotton stationery)

Same layout on screen, in print (A4) and in the shared PNG (`paint()`).

- **Header**: 5 px solid brand-colour top edge (`--ac`) on warm ivory cotton paper (`#fcfbf7`), holding the logo (or monogram seal), business name in Cormorant Bold, contact lines, hairline rule, italic "Invoice" title, number, and a tilted "PAID" ink stamp only when paid. Overdue and Unpaid never appear on the sheet; they stay in the status pill above it.
- **Body**: Billed to, Issued, Due (and Paid on) enclosed by crisp ink rules, description/qty/amount ledger table, optional subtotal/delivery/discount, tinted total strip with left brand accent bar, remittance slip with one-tap account copy on screen, and footer note.
- **Tokens**: `--acd` (78% brand + black) for labels on paper, `--wash` and `--slip` (brand-tinted warm ivory) for total and payment panels. The sheet is always light, even in dark mode.
- **Minimum text size**: 12 px on screen. Labels use 12 px with .1em tracking.
- **Print**: nav, dialogs, toast and every `.noprint` element (including the account copy button) are hidden; colours print via `print-color-adjust:exact`.
