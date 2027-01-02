# AGENTS.md

Instructions for AI coding assistants (Claude Code, Copilot, etc.) working in this repo.
This file describes **this specific client site**, cloned from `client-site-starter`.
Keep it up to date as the site diverges from the template.

## Before you change anything

1. Read this file completely, then the guide for the area you're changing:
   - [DEVELOPMENT.md](documentation/DEVELOPMENT.md) for architecture, build, media and deploy
   - [TESTING.md](documentation/TESTING.md) for the checks and how to extend them
   - [CMS-GUIDE.md](documentation/CMS-GUIDE.md) when changing content or CMS fields
     (the schema is `.pages.yml`)
   - [CONTRIBUTING.md](CONTRIBUTING.md) for branches, PRs and documentation placement
2. Check `git status` and leave unrelated work alone.
3. A visual or copy request doesn't authorize a new framework, backend, analytics
   service, or history rewrite. Ask first.

## Site-specific rules

Client: **El Sol Cleanouts**, a new house, business, industrial and storage-unit
cleanout company in Las Cruces, NM. The site is served from `https://elsolcleanouts.com/`
(`CNAME`, so the build uses no path prefix), with DNS at Cloudflare pointing at GitHub
Pages. `metadata.url` and `metadata.origin` hold the domain (the sitemap and hreflang links
are built from `origin`; the feed, JSON-LD and the print kit's QR codes from `url`).

- `src/_data/business.json` owns the business name, contact details, hours, service
  area, Formspree ID and social links. Templates hide any blank field. Never fill in a
  phone number, email or owner name the client hasn't given.
- `src/_data/metadata.json` owns the site title, description, language and site URL.
- Page copy lives in `home.json`, `about.json`, `services.json`, `faq.json` (all in the CMS).
  Templates only hold structure.
- The contact form only renders when `business.formspreeId` is set (inbox-only form per
  METHODOLOGY.md). Until then the page shows a "coming soon" notice. Don't add a
  backend for it.
- Don't add unconfirmed claims: licensed/insured, "free" estimates, donation or recycling
  partners, years in business, reviews or testimonials. Add them only when the client
  confirms them.
- **The site is bilingual (English at `/`, Spanish at `/es/`, with Spanish slugs:
  `/es/servicios/`, `/es/nosotros/`, `/es/preguntas/`, `/es/noticias/`, `/es/contacto/`,
  `/es/privacidad/`).** `src/_data/urls.json` is the one map of every page's URL in
  both languages. Each page template is paginated over `src/_data/languages.json`
  (`alias: lang`, `addAllPagesToCollections: true`), declares a `pageKey`, and sets
  `permalink: "{{ urls[lang].<pageKey> }}"`. Links use `urls[lang].<key>` (templates
  set `u = urls[lang]`), never a hardcoded path. `base.njk` uses `pageKey` to find the
  other-language URL for the switch and `hreflang`. Interface text lives in
  `src/_data/strings.json` (`en`/`es`) and `navigation.json` (keys into urls.json).
  It's template text, not in the CMS. CMS copy has a Spanish twin file: `home_es.json`,
  `services_es.json`, `about_es.json`, `faq_es.json`, plus `taglineEs`/`serviceAreaEs`/
  `hoursEs` in `business.json`, `roleEs`/`bioEs` on crew members, and `altEs`/`captionEs`
  on gallery photos. Spanish news posts live in `src/posts/es/` (directory data sets
  `lang: es` and an `/es/noticias/` permalink). A shared `translationKey` pairs a post
  with its translation. A post without a twin gets a switch link to the other news page
  but no `hreflang`.
  To add a page: add its key to both languages in `urls.json`, paginate it the same way,
  add its strings to **both** languages in `strings.json`, and add a nav entry if needed.
- Spanish copy uses formal "usted" and border-region vocabulary: "cotización" (not
  "presupuesto") for an estimate, "bodega (storage)" for a storage unit, "desocupar" for
  a cleanout. Keep new copy consistent. Never machine-translate client edits. The
  client writes both versions in the CMS.
- **Service landing pages** (one per service: `/services/house-cleanouts/`, `business-cleanouts/`,
  `industrial-cleanouts/`, `storage-unit-cleanouts/`, plus the extra `estate-cleanouts/`, and
  their Spanish twins under `/es/servicios/`) are data-driven:
  `service_pages.json` / `service_pages_es.json` (CMS "Service Pages") are flattened by
  `src/_data/servicePageList.js` and paginated by one template, `src/service-page.njk`.
  Twins pair by `key` and set `translationUrl`. A `services.json` entry links to its
  page through `detailKey` (the `servicePageFor` filter). Adding a page is a CMS edit:
  same `key` in both files, a slug each. `servicePageList.js` normalizes slugs and drops
  blank or duplicate ones so a CMS typo can't break the build; a page with no twin gets
  `noHreflang`. Optional fields: `sendUs` (what to send for an estimate), `ctaText`, and
  `related` (another page's key, rendered as a "Related:" link). Each page emits FAQPage
  JSON-LD plus a `@graph` of the LocalBusiness `@id`, a Service and a BreadcrumbList.
  "Other cleanouts" lists sibling landing pages first, then services without a page.
  Keep a landing page's `title` equal to its `services.json` title when it's the same
  service, so the Service Area list shows it once; estate is the extra page. The home
  service cards and the footer link to a service's landing page when the titles match,
  otherwise to its section on `/services/`. A landing page no service points to
  (estate) is listed by the `servicePageOrphans` filter: in the footer, and on
  `/services/` once, under the first service whose page names it as `related` (house;
  storage relates to estate too, so `servicePageExtrasFor` picks the first).
- **Front matter escaping**: `eleventyComputed` string values end in `| safe`, because
  the layout escapes them again on output. Without it `&` renders as `&amp;amp;`.
- **Service area** (`/service-area/`, `/es/area-de-servicio/`, `src/service-area.njk`) lists
  `business.serviceTowns` (CMS "Communities Served"). The client
  confirmed the outer limits in January 2027: Truth or Consequences to the north, Deming
  and Silver City to the west, and Alamogordo, Cloudcroft and Ruidoso to the east. The
  communities next to Las Cruces (Mesilla, Doña Ana, University Park, Organ, Fairacres)
  were seeded earlier and aren't individually confirmed. The list also feeds `areaServed`
  in the JSON-LD. The limits are written out in `areaLede` and `areaDescription`
  (`strings.json`) and the "What areas do you serve?" FAQ, in both languages, so update
  those with the list. The flyer footer prints the short `serviceArea` wording. Describe
  places only; no demographics or stats.
- **Reviews** (`reviews.json`, CMS "Reviews", `components/reviews.njk`) render only when
  the list has entries, and each review shows only when its `consent` box ("Customer
  Agreed in Writing") is checked; `date` is optional. Reviews must be real, client-supplied, and quoted verbatim in
  the language written (`language` sets the `lang` attribute). There is no AggregateRating
  markup, and don't add any without a real review source.
- **Mobile quick-contact bar** (`components/mobile-bar.njk`): fixed to the bottom below
  48rem on every page except Contact. It shows Get an estimate always, and Call/Text once
  `phone`/`textMessages` are set, using the short `callShort`/`textShort`/`estimateShort`
  strings. `body.has-mobile-bar` reserves space for it, and `scroll-padding-bottom` keeps
  keyboard focus from hiding behind it (WCAG 2.4.11). It's hidden on screens under 30rem
  tall, under 20rem wide (very large browser text) and in print. Text links carry a "Message and data rates may apply" note.
- **Contact page states** (`src/contact.njk`): with a `formspreeId` it shows the form;
  without one, a "coming soon" notice. If phone/email are also blank, the H1 becomes
  `contactSoonHeading` ("Contact us") and the notice links to Services and the FAQ
  instead of promising contact details. Both states show the "What to send for an
  estimate" list (`sendUsGeneric`) and "What happens next" (`nextSteps`). Keep those
  steps to what the site already promises (price before work starts) and don't add
  response times or same-day claims without the client's say-so.
  The form requires a phone number (the business works by call and text); email is
  optional. Formspree can't take attachments, so the form's photos hint points people
  to text or email their photos after sending. The page header carries Call/Text
  buttons because the mobile bar is off on this page.
- **Inner page headers**: service pages, About and Service Area show ghost Call/Text
  buttons in the page header on wider screens; below 48rem they're hidden and the mobile
  bar does the job. News isn't in the header nav (one post so far); it's linked from the
  footer's legal line.
- **Page titles**: `seoTitle` (from `*SeoTitle` strings) overrides the short nav `title`
  in `<title>`/`og:title`; the layout appends ` | El Sol Cleanouts`, so don't repeat the
  brand name in an `seoTitle`. The 404 page gets `noindex` instead of a canonical link.
- `src/privacy.njk` is a privacy notice describing exactly what the site does: the
  Formspree form, and no analytics, cookies or ads. Adding any third-party service
  (analytics, maps, embeds, fonts from a CDN) means updating it in both languages.
- Storage-unit and estate copy says the crew confirms the customer has the right to clear
  the unit or estate (rental agreement or estate paperwork). Keep that if the copy is
  rewritten. A persona legal review flagged clearing "abandoned" units as a risk.
- `gallery.json` (CMS "Job Photos") and the hero `trust` list render only real,
  client-supplied content. The gallery section is hidden while the list is empty. Never
  seed either with stock photos or unconfirmed claims.
- Phone-based buttons (Call, Text, WhatsApp) come from `components/contact-links.njk`
  and appear only when `phone`, `textMessages` and `whatsapp` are set in `business.json`.
- Focus rings: the global terracotta outline is swapped for cream on the CTA band and
  sun gold on dark plum (end of `components.scss`). Keep that if you add a new dark or
  accent-colored section.
- Lists styled with `list-style: none` carry `role="list"`, because Safari's VoiceOver
  otherwise stops announcing them as lists. Do the same for new ones.
- The home page links the newest post in each language under "More about El Sol"
  (`latestNews` string), so news has a route besides the footer.
- The sitemap (`src/sitemap.xml.njk`) and `robots.txt` are plain templates that build
  absolute URLs with `htmlBaseUrl(metadata.origin)`. The sitemap plugin is not used,
  because it breaks on paginated templates. `check-publish` fails if either still says
  `example.com`.
- The Organ Mountains SVG (`components/organ-mountains.njk`) is the brand's centerpiece.
  See [DESIGN.md](documentation/DESIGN.md) before changing it or the palette.

- **Print kit** (`marketing/`, not part of the website build): `npm run marketing`
  renders the business card (two-sided, one-sided, and one-sided on an Avery 5871 sheet),
  flyers (plain and tear-off), realtor postcards and vehicle magnet to
  `marketing/print/*.pdf` (0.125in bleed, except the Avery sheet, which has none) and `marketing/previews/*.jpg`, from
  `marketing/copy.json`, `business.json` and the site's own SVG components. Files carry a
  `-PROOF` suffix while there's no phone and no `formspreeId` (the QR would lead to a
  "coming soon" page). Re-run it after changing business details or the art, and keep
  `copy.json` to the same no-invented-claims rule as the site. See `marketing/README.md`.

## Commands

- **Dev**: `npm start` (Sass + Eleventy at http://localhost:8080/)
- **Build**: `npm run build` (production build into `docs/`, then the publish guard)
- **Offline tests**: `npm test` (unit tests for the build scripts; no browser, no network)
- **Browser checks**: `npm run test:browser` (against an existing `docs/` build)
- **Everything**: `npm run check` (offline tests, build, browser checks)
- **CI build**: `npm run build:ci` (GitHub Actions only: media optimization and the
  stricter publish guard)
- **Cleanup**: `npm run clean:artifacts`

## Generated output

- `src/` is the website source; `documentation/` holds maintained guides.
- `dev/` and `docs/` are disposable, ignored build output. Never edit `docs/` to fix
  something; change `src/` and rebuild.
- Keep original media in `src/_includes/img/`. Media is optimized only in GitHub Actions.
- `test-results/`, `playwright-report/` and `.cache/` are generated and ignored.

## Code style

- 2-space indentation, LF line endings, trim trailing whitespace, UTF-8 (per `.editorconfig`)
- Write links as root-relative (`/about/`); the build adds the GitHub Pages path prefix
  when the site has no custom domain.
- Images: `<img src="{{ src }}" alt="…" {% imageSize src %}>` so the browser reserves
  space. Add `loading="lazy" decoding="async"` below the fold.
- Don't hardcode content that a non-technical client might want to change — put it in
  `src/_data/` or a Pages CMS collection instead.

## Adding a new page

1. Create `src/<page-name>.njk` with front matter `layout: layouts/page.njk` and exactly
   one `<h1>`
2. Make it bilingual: add its key to both languages in `src/_data/urls.json`, paginate it
   over `languages.json` with a `pageKey` like the other pages, and add its text to both
   languages in `src/_data/strings.json` (see the bilingual rule above)
3. Add it to `src/_data/navigation.json` if it belongs in the nav
4. If the client should be able to edit its content, add a matching entry to `.pages.yml`
   and document it in the CMS guide

New pages are picked up by the browser checks automatically through the sitemap.

## Verifying a change

- Code, template, or content changes: `npm run check`, then look at the affected pages in
  `npm start` at phone and desktop widths. Fix failures in `src/`; don't loosen a check
  or raise a budget without saying why in the commit.
- Documentation-only changes: check relative links and run `git diff --check`.
- After a merge to `main`, the deploy job's **Verify the live site serves this build**
  step must pass before reporting the change as shipped.
- Update the relevant guide in the same commit as the behavior it describes.

## What NOT to do

- Don't commit `dev/`, `docs/`, or test output
- Don't add a runtime backend/server — this is a static site by design (see the
  reference repos in [REFERENCES.md](documentation/REFERENCES.md) when a client needs one)
- Don't remove content hashing from CSS or media — it's what makes far-future,
  immutable caching safe
- Don't run `scripts/optimize-media.mjs` locally to "fix" media; it's a CI step
