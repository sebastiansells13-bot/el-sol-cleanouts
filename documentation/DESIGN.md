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
| Headings | Rockwell (slab serif) | `"Roboto Slab", "Museo Slab", Georgia, serif` | 700 | none, system fonts |
| Body | Avenir Next | `Avenir, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` | 400, 600, 700 | none, system fonts |

The slab serif reads sturdy and hands-on, like stenciled lettering on a work truck. No web
fonts are loaded, so nothing is fetched from a third party. Windows and Android fall
back to Georgia and Segoe UI/Roboto. If the client wants identical rendering everywhere,
self-host a slab (e.g. Roboto Slab via `@fontsource`) rather than linking Google Fonts.

## Imagery and components

- **Organ Mountains:** `src/_includes/components/organ-mountains.njk` is a hand-drawn SVG
  of the range as seen from Las Cruces: the Needles' spires in the middle, lower
  ridges north and south, desert floor with two yuccas, and the sun rising behind.
  It's the home-page hero, and a ridge-only variant (`mountainsVariant = "footer"`)
  tops every page's footer. The hero crops from the sides (`xMidYMax slice`) so the
  Needles stay centered on phones.
- **Photography:** none yet. Real before/after job photos from the client are the best
  addition. Don't use stock photos of people presented as the crew.
- **Icons:** simple line icons per service (`components/icon.njk`), chosen in the CMS.
- **Shape:** 0.75rem radius, pill buttons, sun-gold top border on service cards.
- **Motion:** the sun rises once on page load. Only under
  `prefers-reduced-motion: no-preference`; card hover lift likewise.

## Don'ts

- Don't put text in sun gold (`$color-sun`) on a light background. It fails contrast.
- Don't replace the mountains with a stock photo of a different range.
- Don't add claims the client hasn't confirmed (licensed/insured, free estimates,
  donation/recycling partners, years in business).
