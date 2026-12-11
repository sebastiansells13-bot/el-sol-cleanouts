# Design direction

The visual decisions for this site and the reasons behind them. Update this in the same
commit as any change to `src/_includes/css/variables.scss`.

## Direction

- **Direction:** _A fresh start at sunrise over the Organ Mountains._ "El Sol" is the
  sun coming up behind the Needles, the view every Las Cruces resident knows. A cleanout
  is a new start, and the sunrise says that without stock photos.
- **Audience:** Las Cruces homeowners, families settling an estate, landlords, small
  business owners and facility managers who need a space emptied.
- **Tone words (3):** warm, dependable, local
- **Should not look like:** a generic junk-removal franchise (lime green, cartoon
  trucks, stock photos of smiling movers), or a Southwest cliché (turquoise and kokopelli).

## Source material

| Source | What it contributed |
|---|---|
| Logo | None supplied yet. The logo mark (`components/logo-mark.njk`) is a sun behind a three-spire ridge, drawn for the site. Replace it if the client gets a real logo. |
| Place | The Organ Mountains seen from Las Cruces at sunrise and sunset: the Needles' organ-pipe spires, the purple and pink light on the rock ("Organ Mountain purple"), caliche and adobe sand, yuccas on the desert floor. |
| Name | "El Sol": the sun is the brand color and the hero's focal point. |
| Example sites | None given yet. |

## Palette

Contrast was measured with the WCAG formula. Text needs 4.5:1 (3:1 for 24px+ or 19px bold).

| Token | Value | Source | Used for | Contrast |
|---|---|---|---|---|
| `$color-bg` | `#fbf6ee` | desert sand in morning light | page background | n/a |
| `$color-surface` | `#ffffff` | — | cards, FAQ, form fields | n/a |
| `$color-tint` | `#f4e6d2` | caliche / adobe | alternating section wash | text 12.2:1, accent text 5.2:1 |
| `$color-text` | `#2e2236` | mountains in shadow | body text, headings | 14.0:1 on bg |
| `$color-muted` | `#5c4a62` | ridge mauve | secondary text | 7.5:1 on bg, 8.0:1 on white |
| `$color-accent` | `#b5400f` | red chile / terracotta | buttons, CTA band | white on it 5.7:1 |
| `$color-accent-text` | `#a83a0d` | deepened accent | links | 6.0:1 on bg |
| `$color-sun` | `#f3a33a` | el sol | decorative fills, step numbers | text on it 7.2:1 |
| `$color-sun-light` | `#f9c74f` | sun highlight | links/headings on dark plum | 9.5:1 on dark, 6.7:1 on dark-2 |
| `$color-dark` | `#2e2236` | night ridge | footer, services band | light text 13.6:1 |
| `$color-dark-2` | `#4e3558` | Organ Mountain purple | service cards on dark | light text 9.6:1 |
| `$color-on-dark` | `#fbf3e4` | — | text on dark | see above |

Hero sky gradient: `#fdf3dc → #fbe3b8 → #f6c48e → #eaa07c`; body text on its darkest
stop behind text (`#f6c48e`) is 9.4:1. The mountain layers in the SVG use `#c98e9c`,
`#7a5486`, `#4e3558` and `#2e2236`, decorative only.

### Reserved colors

None.

## Typography

| Role | Family | Fallback stack | Weights | Loading |
|---|---|---|---|---|
| Headings | Bitter (warm slab, like a work-truck sign) | `Rockwell, Georgia, serif` | 700 (wordmark 800) | self-hosted `@fontsource-variable/bitter`, latin subset, preloaded |
| Body | Figtree | `"Avenir Next", "Segoe UI", Roboto, Arial, sans-serif` | 400, 600, 700 | self-hosted `@fontsource-variable/figtree`, latin subset |

Both are variable WOFF2 files copied out of `node_modules` by a passthrough in
`eleventy.config.cjs` to `/assets/fonts/`, declared with `@font-face` (`font-display:
swap`) in `global.scss`. The latin subset covers Spanish (á é í ó ú ü ñ ¿ ¡). Self-hosting
replaced a system-only stack whose headline looked different on every device (Macs
without Rockwell fell back to Georgia).

The slab serif reads sturdy and hands-on, like stenciled lettering on a work truck. No web
fonts are loaded, so nothing is fetched from a third party. Windows and Android fall
back to Georgia and Segoe UI/Roboto. If the client wants identical rendering everywhere,
self-host a slab (e.g. Roboto Slab via `@fontsource`) rather than linking Google Fonts.

## Imagery and components

- **Organ Mountains:** `src/_includes/components/organ-mountains.njk` is the range as
  seen from downtown Las Cruces. The ridge line is traced from real terrain: USGS 10 m
  elevation data (OpenTopoData's `ned10m`) sampled along bearings 48–122° out to 32 km,
  keeping the highest angle per bearing (with earth-curvature correction), height
  stretched about 4x. Left to right: the northern ridges toward San Agustin Peak, the
  Needles (Organ Needle, the highest point, sits under the sun), the rounded peaks to the
  south, then the drop-off. Behind it the sun rises as a half disc with four rays; the
  desert floor has soaptree yuccas. It's the home-page hero. A ridge-only variant
  (`mountainsVariant = "footer"`, viewBox `0 0 1440 40`, `xMidYMax slice`), traced from
  the same data, tops every footer and sits as a thin `$color-dark-2` strip under every
  inner-page header. The hero crops from the sides so the Needles stay centered on phones.
  To regenerate: `cd scripts/organ-skyline && python3 horizon.py && python3 to_svg.py 48
  122 48 292`, then paste `paths.json`'s `hero` and `footer` into the two `d` attributes
  (about 6 minutes; the free API allows 1 request a second).
- **Roadrunners:** two greater roadrunners (New Mexico's state bird), as flat
  silhouettes on the desert floor of the hero. One dashes in from the left, stops to bob
  its head and runs off. A smaller one crosses right to left a little later. Each bird runs once per page load
  and then stays off-screen, so nothing keeps moving after about 20 seconds. That's still
  longer than the 5 seconds WCAG 2.2.2 allows without a pause control. Pure CSS
  keyframes (`rr-*` in `components.scss`) move each bird and swap its leg poses. With
  `prefers-reduced-motion`, only the first bird shows, standing still.
- **Logo mark and favicon:** the sun behind five pointed needles of stepped heights,
  the tallest just right of center, simplified from the traced hero skyline. A
  matching round stroke softens the points.
- **Hero layout:** text left-aligned on the logo's edge (eyebrow in accent red, Bitter
  H1 on one line from 48rem in English (no width cap, size scales with the viewport), balanced over two lines in Spanish and on phones; lede capped at 34rem, check-mark trust
  points). From 48rem the hero fills the first screen (`min-height` from `100svh` minus
  the 4.5rem header) with the range at the bottom, so the mountains are in view on a
  laptop.
- **Social preview:** `src/_includes/img/social-card.png` (1200×630) is generated by
  `scripts/make-social-card.mjs` from the hero SVG. Re-run it after changing the art.
- **Photography:** none yet. Real before/after job photos from the client are the best
  addition. Don't use stock photos of people presented as the crew.
- **Icons:** simple line icons per service (`components/icon.njk`), chosen in the CMS.
- **Shape:** 0.75rem radius, pill buttons, sun-gold top border on service cards.
- **Header:** on phones, the logo and language switch share the top row, and the nav is
  one swipeable row with a faded right edge. From 64rem it's a single sticky row.
- **Mobile quick-contact bar:** a dark plum bar fixed to the bottom on phones (not on
  Contact): a terracotta "Get an estimate" pill plus Call/Text once a phone number is set.
- **Focus:** a 3px terracotta ring, swapped for cream on the CTA band and sun gold on
  dark plum (where terracotta falls under 3:1).
- **Motion:** the sun rises once on page load. Only under
  `prefers-reduced-motion: no-preference`; card hover lift likewise.

## Don'ts

- Don't put text in sun gold (`$color-sun`) on a light background. It fails contrast.
- Don't replace the mountains with a stock photo of a different range.
- Don't add claims the client hasn't confirmed (licensed/insured, free estimates,
  donation/recycling partners, years in business).
