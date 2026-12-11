# El Sol Cleanouts print kit

Print-ready PDFs (with 0.125 in bleed) and trimmed JPG previews, built from the
website's own data and artwork so the kit always matches the site.

## What to order first

A starting point, not a rule. Adjust once you see what gets used.

1. One printed proof of each card and the magnet. Test-scan every QR.
2. About 250 one-sided and 100 two-sided cards.
3. About 50 English and 50 Spanish postcards.
4. About 15 English and 5 Spanish tear-off sheets.
5. One magnet per truck door.
6. Print plain flyers at a local shop as needed.

| Piece | Size | Language | File |
|---|---|---|---|
| Business card | 3.5 × 2 in, two-sided | Bilingual (EN front, EN + ES back) | `print/business-card.pdf` |
| Business card, one-sided | 3.5 × 2 in, one side (blank back) | Bilingual (EN with an ES line) | `print/business-card-one-sided.pdf` |
| Business card, one-sided, Avery 5871 sheet | US Letter, 10 cards (2 × 5), for printing at home or the office | Bilingual (EN with an ES line) | `print/business-card-one-sided-avery-5871.pdf` |
| Flyer | US Letter | Separate EN and ES | `print/flyer-en*.pdf`, `print/flyer-es*.pdf` |
| Tear-off flyer (community boards) | US Letter, 8 QR tabs | Separate EN and ES | `print/flyer-tearoff-*.pdf` |
| Realtor / property manager postcard | 6 × 4 in, two-sided, mailable | Separate EN and ES | `print/postcard-*.pdf` |
| Vehicle magnet | 24 × 12 in | Bilingual | `print/vehicle-magnet*.pdf` |

The door hanger and yard sign were cut. Cold door-to-door hanging is a poor fit
for a one-time, need-based service and runs into HOA and neighbor complaints.
Yard signs need permission and do little before there are jobs to put them at.

## Before printing

The phone number and Formspree form ID are in `src/_data/business.json`, so the files
in `print/` are print-ready (no `-PROOF` suffix).

If the phone number and `formspreeId` are both ever cleared, the build marks every
file `-PROOF` again, because the QR codes would lead to a Contact page that says
estimate requests are "coming soon". The magnet is a proof whenever there's no phone
number, because a QR on a moving vehicle can't be scanned.

After changing the phone number or any print copy, run `npm run marketing`, check
`previews/`, then send the PDFs in `print/` to the printer.

The QR codes and the printed web address come from `url` in `src/_data/metadata.json`
(now `https://elsolcleanouts.com`). If the domain ever changes, update it there, run
`npm run marketing:qr` to regenerate the QR codes (needs `pip install reportlab`),
then `npm run marketing`.

## Printing notes

- The PDFs are RGB with 0.125 in bleed on every side and no crop marks, which is what
  online printers like Vistaprint and most local shops want. Ask for a printed
  proof. Dark plum areas can print lighter or muddier on uncoated stock.
- Card and postcard: 14–16 pt coated stock, matte or satin. Flyers: 80–100 lb text.
- Business cards: the one-sided card is for handing out at jobs. The two-sided
  card is for realtor, property-manager and attorney offices, where the back's
  service list does the selling. Most cards go out at jobs, so the one-sided card is the bigger order. Add two-sided cards for partner visits.
  To order the one-sided card, choose one side printed, upload
  `business-card-one-sided.pdf` as the front and leave the back blank. For the
  two-sided card, upload `business-card.pdf`: page 1 is the front, page 2 the back.
  Magnet: 30 mil vehicle magnet with rounded corners. Measure the truck door first.
- Avery 5871 (Clean Edge business cards, 10 per sheet): print
  `business-card-one-sided-avery-5871.pdf` from Adobe Reader or Preview at **100% /
  Actual size** (turn off "Fit to page" and any scaling), on US Letter. Print one copy
  on plain paper first and hold it against a card sheet up to a light to check the
  cards line up. The mountain band runs to each card's bottom edge, so if your printer
  shifts the page, a thin strip of purple can show on the next card's top edge. If
  that happens, nudge the printer's paper guides and try again. Feed one sheet at a
  time and use the printer's heavy or card stock setting.
- Test-scan every QR on the printed proof before the full run. Each QR has a 4-module quiet zone built into its white frame, and the two-sided card's back has a "Scan for an estimate" caption under it.
- Tear-off sheets: the tabs carry the QR, name, phone and a one-word service line. Cut lines run to the sheet edge.
- Postcards: the front has a contact line (phone and web address) over the art. The back's web address sits above the bottom 5/8 in, which the USPS barcode needs. Leave the right half clear for the address, postage and the USPS
  barcode. The file only marks the postage spot.

## Where to use them (Las Cruces)

| Piece | Where | Permission |
|---|---|---|
| Business card | One-sided at every job; two-sided at partner visits | None |
| Postcard | Hand-deliver to realtor offices, property managers, estate and probate attorneys, title companies | Leave a stack only if the office agrees |
| Tear-off flyer | Storage facility boards, laundromats, grocery and feed store boards, library and community center boards, church boards | Ask the manager first. Many boards need a staff date stamp |
| Flyer | Hand to customers, attach to emails as a PDF, leave at partner offices | None |
| Flyer (NMSU move-out season) | Off-campus apartment and residence-life boards | Follow campus posting rules and get the apartment manager's OK |
| Magnet | The work truck | Check the vehicle's lease terms |

The Spanish pieces go in the same places as the English ones, leaning on
laundromats, grocery stores, churches and offices that serve Spanish-speaking clients.

When someone calls or sends the form, ask how they heard about El Sol and keep a
tally (card, postcard, flyer, truck). After 3 weeks, reprint what's working.

Don't staple flyers to utility poles or street signs, which is fined in most cities,
and don't put them on windshields.

## For the developer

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
