# El Sol Cleanouts print kit

Print-ready PDFs (with 0.125 in bleed) and trimmed JPG previews, built from the
website's own data and artwork so the kit always matches the site.

| Piece | Size | Language | File |
|---|---|---|---|
| Business card | 3.5 × 2 in, two-sided | Bilingual (EN front, EN + ES back) | `print/business-card*.pdf` |
| Flyer | US Letter | Separate EN and ES | `print/flyer-en*.pdf`, `print/flyer-es*.pdf` |
| Tear-off flyer (community boards) | US Letter, 8 QR tabs | Separate EN and ES | `print/flyer-tearoff-*.pdf` |
| Realtor / property manager postcard | 6 × 4 in, two-sided, mailable | Separate EN and ES | `print/postcard-*.pdf` |
| Vehicle magnet | 24 × 12 in | Bilingual | `print/vehicle-magnet*.pdf` |

The door hanger and yard sign were cut. Cold door-to-door hanging is a poor fit
for a one-time, need-based service and runs into HOA and neighbor complaints.
Yard signs need permission and do little before there are jobs to put them at.

## Before printing: why every file says PROOF

`src/_data/business.json` has no phone number and no `formspreeId` yet. Until
one of them is set, the QR codes lead to a Contact page that says estimate requests
are "coming soon", so every file is written with a `-PROOF` suffix. The magnet stays
a proof until there's a phone number, because a QR on a moving vehicle can't be scanned.

To make the kit print-ready:

1. Add `phone` (and `textMessages: true` if the number takes texts) and/or
   `formspreeId` in Pages CMS → Business Info, or in `src/_data/business.json`.
2. Run `npm run marketing`. The phone number drops into the same slot that now shows
   "Scan for an estimate →", so the layouts don't change.
3. Check `previews/` and send the PDFs in `print/` (no longer `-PROOF`) to the printer.

If the site moves to a custom domain, update `url` in `src/_data/metadata.json`, run
`npm run marketing:qr` to regenerate the QR codes (needs `pip install reportlab`),
then `npm run marketing`. A short domain would also make the printed web address
readable on the card and magnet.

## Commands

- `npm run marketing` builds every piece into `print/` and `previews/`. It uses
  Playwright's Chromium. To use an installed Google Chrome instead, run
  `PW_CHANNEL=chrome npm run marketing`.
- `npm run marketing:qr` regenerates `assets/qr-estimate-en.svg` and `-es.svg`.

## Where things come from

- **Copy**: `copy.json`. It makes only claims the website makes: based in Las
  Cruces, price before any work starts, English and Spanish, the services and towns.
  Don't add "free estimates", "same-day", "licensed and insured", prices, years
  in business or response times unless the client confirms them.
- **Business details** (name, phone, email, towns): `src/_data/business.json`.
- **Art**: the site's Organ Mountains hero, footer ridge, logo mark and service
  icons, read straight from `src/_includes/components/`. Every piece shows the
  whole mountain range with sky above the peaks. `hero()` in `build.mjs` takes the
  art box's size and builds a viewBox with exactly that shape, so nothing gets
  cropped. Where a box is wider than the art can fill at that height (the Spanish
  flyers and the magnet), the desert runs on flat past the range.
- **Fonts**: Bitter and Figtree, from the site's `@fontsource-variable` packages.
  They're embedded in the PDFs.
- **Layout**: `build.mjs`, one function per piece.

## Printing notes

- The PDFs are RGB with 0.125 in bleed on every side and no crop marks, which is what
  online printers like Vistaprint and most local shops want. Ask for a printed
  proof. Dark plum areas can print lighter or muddier on uncoated stock.
- Card and postcard: 14–16 pt coated stock, matte or satin. Flyers: 80–100 lb text.
  Magnet: 30 mil vehicle magnet with rounded corners. Measure the truck door first.
- Test-scan every QR on the printed proof before the full run.
- Postcards: leave the right half clear for the address, postage and the USPS
  barcode. The file only marks the postage spot.

## Where to use them (Las Cruces)

Start small: about 250 cards and 50 postcards per language. Hand them out for
3 weeks, then decide what to reprint.

| Piece | Where | Permission |
|---|---|---|
| Business card | Every job, every partner visit | None |
| Postcard | Hand-deliver to realtor offices, property managers, estate and probate attorneys, title companies | Leave a stack only if the office agrees |
| Tear-off flyer | Storage facility boards, laundromats, grocery and feed store boards, library and community center boards, church boards | Ask the manager first. Many boards need a staff date stamp |
| Flyer | Hand to customers, attach to emails as a PDF, leave at partner offices | None |
| Flyer (NMSU move-out season) | Off-campus apartment and residence-life boards | Follow campus posting rules and get the apartment manager's OK |
| Magnet | The work truck | Check the vehicle's lease terms |

Don't staple flyers to utility poles or street signs, which is fined in most cities,
and don't put them on windshields.
