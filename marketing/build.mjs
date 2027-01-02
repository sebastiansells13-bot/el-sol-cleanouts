// Builds the El Sol Cleanouts print kit: HTML -> print PDFs (with 0.125in
// bleed) + JPG previews (trimmed). Run: npm run marketing
//
// Business details come from src/_data/business.json, art from the site's own
// SVG components, copy from marketing/copy.json. When business.json has no
// phone and no formspreeId, the estimate QR leads to a "coming soon" page, so
// every file is written with a -PROOF suffix (the magnet needs a phone either way).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const json = (p) => JSON.parse(read(p));

const business = json("src/_data/business.json");
const metadata = json("src/_data/metadata.json");
const copy = json("marketing/copy.json");

const BLEED = 0.125; // inches
const siteUrl = metadata.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
const hasPhone = Boolean(business.phone);
const estimateLive = hasPhone || Boolean(business.formspreeId);

// ---------- art, lifted from the site components ----------
const stripNunjucks = (s) => s.replace(/\{#[\s\S]*?#\}/g, "").replace(/\{%[\s\S]*?%\}/g, "");
const mountainsSrc = read("src/_includes/components/organ-mountains.njk");
const footerRidge = mountainsSrc.match(/<svg class="mountains mountains--footer"[\s\S]*?<\/svg>/)[0];
const heroSvg = stripNunjucks(mountainsSrc.match(/<svg class="mountains" viewBox="0 0 1440 360"[\s\S]*?<\/svg>/)[0]);
const markSvg = stripNunjucks(read("src/_includes/components/logo-mark.njk")).trim();
const iconSrc = read("src/_includes/components/icon.njk");
const qr = (lang) => fs.readFileSync(path.join(here, `assets/qr-estimate-${lang}.svg`), "utf8");

// The hero art lives in a 1440 x 360 viewBox. Its tallest peak (Organ Needle)
// tops out at y=48, the sun at y=40 and the sun's rays at about y=15, so every
// piece shows the art from y=ART_TOP down: the whole range with sky above it,
// as on the site. hero() takes the art box's size in inches and builds a
// viewBox with exactly that aspect ratio, so nothing is left for
// preserveAspectRatio to crop.
const ART_W = 1440, ART_H = 360, ART_TOP = 12;
const artHeight = (wIn) => (wIn * (ART_H - ART_TOP)) / ART_W; // box height that fits the art's full width
// Where each layer meets the art's left/right edge (y), and the height it
// settles at beyond it. When a box is wider than the art at the scale its
// height allows, each layer carries on from that edge: the range tapers into
// low foothills and the ground rolls on, so it never ends in a flat band.
const GROUND = [
  { find: /<path fill="#C98E9C"[^>]*\/>/, fill: "#C98E9C", left: 226, right: 186, rest: 244, fall: 700, step: 90, rough: 5 },
  { find: /<path fill="#7A5486"[^>]*\/>/, fill: "#7A5486", left: 199.9, right: 246.9, rest: 276, fall: 420, step: 14, rough: 9 },
  { find: /<path fill="#4E3558"[^>]*\/>/, fill: "#4E3558", left: 330, right: 312, rest: 314, fall: 200, step: 95, rough: 9 },
  { find: /<g fill="#2E2236">\s*<path [^>]*\/>/, fill: null, left: 338, right: 328, rest: 334, fall: 200, step: 120, rough: 3 }, // inherits the <g>'s fill
];
// One layer's outline from the art's edge out to `width` units away. The
// roughness is a fixed pseudo-random series, so every build draws the same line.
function foothills(g, side, width) {
  const sign = side === "left" ? -1 : 1, edge = side === "left" ? 0 : ART_W, y0 = g[side];
  const x = (d) => (edge + sign * d).toFixed(1);
  let seed = side === "left" ? 7 : 19;
  const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
  // Tucked a few units under the art so no hairline shows at the join.
  let d = `M${x(-6)},${ART_H} L${x(-6)},${y0 + 14} L${x(0)},${y0}`;
  for (let at = g.step; at < width + g.step; at += g.step) {
    const swell = Math.sin(at / 130) * g.rough * 0.8;
    const y = g.rest + (y0 - g.rest) * Math.exp(-at / g.fall) + (swell + noise() * g.rough) * Math.min(1, at / 60);
    d += ` L${x(at)},${y.toFixed(1)}`;
  }
  return `<path${g.fill ? ` fill="${g.fill}"` : ""} d="${d} L${x(width + g.step)},${ART_H} Z"/>`;
}

// w, h: the art box in inches. cx: the art x to centre on when the box is
// narrower than the art. anchor: where the art sits when the box is wider.
function hero({ w, h, cx = 640, anchor = "center", rr = 470, birds = true }) {
  const vh = ART_H - ART_TOP;
  const vw = (vh * w) / h;
  const x0 = vw <= ART_W
    ? Math.min(Math.max(cx - vw / 2, 0), ART_W - vw)
    : anchor === "right" ? ART_W - vw : (ART_W - vw) / 2;
  const x1 = x0 + vw;
  const viewBox = [x0, ART_TOP, vw, vh].map((n) => +n.toFixed(2)).join(" ");
  let svg = heroSvg.replace('viewBox="0 0 1440 360"', `viewBox="${viewBox}"`).replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="xMidYMax meet"');
  for (const g of GROUND) {
    const left = x0 < 0 ? foothills(g, "left", -x0) : "";
    const right = x1 > ART_W ? foothills(g, "right", x1 - ART_W) : "";
    if (left || right) svg = svg.replace(g.find, (m) => m + left + right);
  }
  svg = svg.replace('class="mountains"', `class="art" style="--rr:${rr}px"`);
  if (!birds) svg = svg.replace(/class="rr rr--a"/, 'class="rr rr--a" style="display:none"');
  return svg;
}
function icon(name) {
  const body = iconSrc.match(new RegExp(`iconName == "${name}" %\\}([\\s\\S]*?)\\{%`));
  const fallback = iconSrc.match(/\{% else %\}([\s\S]*?)\{% endif %\}/)[1];
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${(body ? body[1] : fallback).trim()}</svg>`;
}
const mark = (reversed = false) => (reversed ? markSvg.replace(/#4E3558/g, "#FBF3E4") : markSvg).replace('class="logo-mark"', 'class="mark"');

// ---------- shared pieces ----------
const fontDir = pathToFileURL(path.join(root, "node_modules/@fontsource-variable")).href;
const baseCss = `
@font-face{font-family:"Bitter";font-weight:100 900;src:url("${fontDir}/bitter/files/bitter-latin-wght-normal.woff2") format("woff2-variations");unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:"Bitter";font-weight:100 900;src:url("${fontDir}/bitter/files/bitter-latin-ext-wght-normal.woff2") format("woff2-variations");unicode-range:U+0100-024F}
@font-face{font-family:"Figtree";font-weight:300 900;src:url("${fontDir}/figtree/files/figtree-latin-wght-normal.woff2") format("woff2-variations");unicode-range:U+0000-00FF,U+2000-206F,U+2190-21FF}
@font-face{font-family:"Figtree";font-weight:300 900;src:url("${fontDir}/figtree/files/figtree-latin-ext-wght-normal.woff2") format("woff2-variations");unicode-range:U+0100-024F}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"Figtree",sans-serif;color:#2E2236;background:#888}
h1,h2,h3,.wordmark{font-family:"Bitter",serif;letter-spacing:-0.01em;line-height:1.1}
h1,h2,h3{text-wrap:balance}
.sheet{position:relative;overflow:hidden;background:#FBF6EE;break-after:page}
.sheet:last-child{break-after:auto}
.art{display:block;width:100%;height:100%}
.art .rr--a{transform:translateX(var(--rr))}
.art .rr--b,.art .rr__run{display:none}
.mark{display:block;flex:none}
.qr{background:#fff;color:#2E2236;border-radius:.06in;line-height:0;flex:none}
.qr svg{width:100%;height:100%;display:block}
.icon{display:block}
.slot{display:flex;flex-direction:column;justify-content:center}
.slot__label{font-weight:600}
.slot__number{font-weight:800;letter-spacing:.01em;white-space:nowrap}
.slot__email{font-weight:500;white-space:nowrap}
.slot--row{flex-direction:row;flex-wrap:wrap;align-items:baseline;justify-content:flex-start;column-gap:.35em}
.slot--row .slot__email{flex-basis:100%}
.slot--cta{flex-direction:row;align-items:center;justify-content:flex-start;gap:.35em;font-weight:800}
.proof-slot{border:2px dashed currentColor;border-radius:.2in;display:grid;place-items:center;font-weight:700}
`;

// Fixed-size contact slot: phone once business.json has one, otherwise an
// arrow pointing at the QR (never "Phone: ____"). The email line follows the
// phone when business.json has one (email: false leaves it off, as on the
// magnet). row: true sets the label on the number's line, to save height.
function slot(c, { arrow = "→", email = true, row = false } = {}) {
  if (hasPhone) {
    const label = business.textMessages ? c.callOrText : c.call;
    return `<div class="slot${row ? " slot--row" : ""}"><span class="slot__label">${label}</span><span class="slot__number">${business.phone}</span>${email && business.email ? `<span class="slot__email">${business.email}</span>` : ""}</div>`;
  }
  return arrow === "←"
    ? `<div class="slot slot--cta"><span aria-hidden="true">${arrow}</span><span>${c.scan}</span></div>`
    : `<div class="slot slot--cta"><span>${c.scan}</span><span aria-hidden="true">${arrow}</span></div>`;
}

function sheet(wIn, hIn, inner, cls = "") {
  return `<section class="sheet ${cls}" style="width:${wIn + 2 * BLEED}in;height:${hIn + 2 * BLEED}in" data-trim="${wIn}x${hIn}">${inner}</section>`;
}
function doc(wIn, hIn, css, sheets, lang = "en") {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>@page{size:${wIn + 2 * BLEED}in ${hIn + 2 * BLEED}in;margin:0}${baseCss}${css}</style></head><body>${sheets.join("")}</body></html>`;
}
// The town list is too long for the flyer footer, so print the short wording.
const towns = (lang) => (lang === "es" && business.serviceAreaEs) || business.serviceArea;

// ---------- 1. business card (3.5 x 2), bilingual, two-sided ----------
function businessCard() {
  const en = copy.en, es = copy.es;
  const bandH = 0.915 + BLEED; // the whole range plus sky, clear of the Spanish line above
  const css = `
.card-front .top{position:absolute;left:0;right:0;top:${BLEED + 0.2}in;display:flex;flex-direction:column;align-items:center;text-align:center}
.card-front .lockup{display:flex;align-items:center;gap:.09in}
.card-front .mark{width:.6in;height:.4in}
.card-front .wordmark{font-weight:800;font-size:17pt}
.card-front .desc{margin-top:.07in;font-size:8pt;font-weight:600}
.card-front .desc-es{font-size:8pt;color:#5C4A62;margin-top:.02in}
.card-front .band{position:absolute;left:0;right:0;bottom:0;height:${bandH}in}
.card-back{background:#2E2236;color:#FBF3E4}
.card-back .safe{position:absolute;inset:${BLEED + 0.19}in}
.card-back .lockup{display:flex;align-items:center;gap:.07in}
.card-back .mark{width:.39in;height:.26in}
.card-back .wordmark{font-weight:800;font-size:11pt}
.card-back .svc{font-size:8.5pt;line-height:1.35}
.card-back .svc-es{display:block;margin-top:.05in}
.card-back .svc-es{color:#DCD4CA}
.card-back .slot__label{color:#E0DEE1}
.card-back .bi{font-size:8.5pt;font-weight:700;color:#F9C74F;margin-top:.08in}
.card-back .slot{margin-top:.1in;font-size:10.5pt;color:#fff}
.card-back .slot__number{font-size:12pt}
.card-back .slot__email{font-size:8.5pt;margin-top:.03in}
.card-back .qr{position:absolute;right:0;top:0;width:.86in;height:.86in;padding:.093in}
.card-back .qr-es{position:absolute;right:-.06in;top:.93in;width:.98in;text-align:center;font-size:6.5pt;font-weight:600;line-height:1.2;color:#DCD4CA}
.card-back .url{position:absolute;left:0;bottom:0;font-size:9pt;font-weight:700;letter-spacing:.01em;color:#fff}`;
  const front = sheet(3.5, 2, `
  <div class="top">
    <div class="lockup">${mark()}<span class="wordmark">${business.name}</span></div>
    <p class="desc">${en.descriptor}</p>
    <p class="desc-es" lang="es">${es.descriptor.split(" · ")[0]}</p>
  </div>
  <div class="band">${hero({ w: 3.5 + 2 * BLEED, h: bandH, birds: false })}</div>`, "card-front");
  const back = sheet(3.5, 2, `
  <div class="safe">
    <p class="svc">${en.servicesShort.replace("|", "<br>")}<span class="svc-es" lang="es">${es.servicesShort.replace("|", "<br>")}</span></p>
    <p class="bi">${en.bilingual}</p>
    ${slot(en, { arrow: "→", row: true })}
    <div class="qr">${qr("en")}</div>
    <p class="qr-es">${en.scan}</p>
    <p class="url">${siteUrl}</p>
  </div>`, "card-back");
  return { name: "business-card", w: 3.5, h: 2, html: doc(3.5, 2, css, [front, back]) };
}

// ---------- 1b. business card (3.5 x 2), bilingual, one-sided ----------
// What a customer needs on one face: name, what we do in both languages,
// phone, email, QR and web. The service list is left to the website (use the
// two-sided card for partner offices). The band is tall enough (0.73in) for the
// whole range to span the trim, with no flat desert filling the sides.
// Colors are solid, not opacity, so the printer's RIP can't flatten them.
function businessCardOneSided() {
  const en = copy.en, es = copy.es;
  const bandH = 0.73 + BLEED;
  const css = `
.card1 .safe{position:absolute;left:${BLEED + 0.16}in;right:${BLEED + 0.16}in;top:${BLEED + 0.15}in}
.card1 .lockup{display:flex;align-items:center;gap:.07in}
.card1 .mark{width:.45in;height:.3in}
.card1 .wordmark{font-weight:800;font-size:13pt}
.card1 .desc{margin-top:.06in;font-size:8pt;font-weight:600}
.card1 .desc-es{font-size:8pt;font-weight:500;color:#4A3A52;margin-top:.01in}
.card1 .desc-es strong{font-weight:700;color:#4E3558}
.card1 .slot{margin-top:.1in;font-size:8.5pt}
.card1 .slot__label{color:#4D4252}
.card1 .slot__number{font-size:12pt}
.card1 .slot__email{font-size:8.5pt;font-weight:600;color:#2E2236;margin-top:.02in}
.card1 .qr{position:absolute;right:0;top:.02in;width:.8in;height:.8in;padding:.085in;border:1px solid #E4D8C8}
.card1 .under-qr{position:absolute;right:-.05in;top:.87in;width:.96in;text-align:center;line-height:1.25}
.card1 .scan{font-size:7pt;font-weight:600;color:#4D4252}
.card1 .url{font-size:7pt;font-weight:700;white-space:nowrap}
.card1 .band{position:absolute;left:0;right:0;bottom:0;height:${bandH}in}`;
  const inner = `
  <div class="safe">
    <div class="lockup">${mark()}<span class="wordmark">${business.name}</span></div>
    <p class="desc">${en.descriptor}</p>
    <p class="desc-es" lang="es">${es.cardLine} · <strong>${es.speaksSpanish}</strong></p>
    ${slot(en, { arrow: "→", row: true })}
    <div class="qr">${qr("en")}</div>
    <div class="under-qr"><p class="scan">${en.scan}</p>${hasPhone ? `<p class="url">${siteUrl}</p>` : ""}</div>
  </div>
  <div class="band">${hero({ w: 3.5 + 2 * BLEED, h: bandH, birds: false })}</div>`;
  return { name: "business-card-one-sided", w: 3.5, h: 2, html: doc(3.5, 2, css, [sheet(3.5, 2, inner, "card1")]), css, inner };
}

// ---------- 1c. one-sided card on an Avery 5871 sheet (print at home/office) ----------
// Avery 5871 (Clean Edge, 2 x 3.5 in, 10 per sheet) uses Avery's standard
// 10-up business card layout on US Letter: 2 columns x 5 rows of cards that
// touch, with 0.75in side margins and 0.5in top and bottom margins. Each card
// is the one-sided card clipped at its trim line (the cards butt up against
// each other, so there is no room for bleed between them). The PDF is the
// whole sheet, no bleed: print it at 100% / "Actual size".
const AVERY_5871 = { pageW: 8.5, pageH: 11, cols: 2, rows: 5, cardW: 3.5, cardH: 2, left: 0.75, top: 0.5 };
function averySheetOneSided(card) {
  const a = AVERY_5871;
  const cells = [];
  for (let r = 0; r < a.rows; r++) for (let c = 0; c < a.cols; c++) {
    cells.push(`<div class="cell" style="left:${a.left + c * a.cardW}in;top:${a.top + r * a.cardH}in"><div class="card card1">${card.inner}</div></div>`);
  }
  const css = `${card.css}
.avery{position:relative;width:${a.pageW}in;height:${a.pageH}in;background:#fff;overflow:hidden}
.cell{position:absolute;width:${a.cardW}in;height:${a.cardH}in;overflow:hidden}
.card{position:absolute;left:${-BLEED}in;top:${-BLEED}in;width:${a.cardW + 2 * BLEED}in;height:${a.cardH + 2 * BLEED}in;overflow:hidden;background:#FBF6EE}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>@page{size:${a.pageW}in ${a.pageH}in;margin:0}${baseCss}${css}</style></head><body><section class="sheet avery">${cells.join("")}</section></body></html>`;
  return { name: "business-card-one-sided-avery-5871", w: a.pageW, h: a.pageH, bleed: 0, html };
}

// ---------- 2. flyer (letter), EN + ES, plain or with tear-off tabs ----------
function flyer(lang, tabs = false) {
  const c = copy[lang], f = c.flyer;
  // The art band has to be tall enough for the whole range, peaks and sun
  // included. EN's one-line headline leaves room for the art at full width;
  // ES's two-line headline leaves less, so its art is a little smaller and the
  // range tapers into foothills at both sides.
  const artH = lang === "es" ? (tabs ? 1.44 : 1.62) : artHeight(8.5 + 2 * BLEED);
  const heroH = lang === "es" ? (tabs ? 3.78 : 3.96) : 4.1;
  const css = `
.hero{position:absolute;left:0;right:0;top:0;height:${heroH + BLEED}in;background:linear-gradient(180deg,#FDF3DC 0%,#FBE3B8 40%,#F6C48E 72%,#EAA07C 100%)}
.hero .art-wrap{position:absolute;left:0;right:0;bottom:0;height:${artH}in}
.hero .text{position:absolute;left:${BLEED + 0.5}in;right:${BLEED + 0.5}in;top:${BLEED + 0.32}in}
.lockup{display:flex;align-items:center;gap:.12in}
.hero .mark{width:.6in;height:.4in}
.hero .wordmark{font-weight:800;font-size:17pt}
.hero h1{font-weight:800;font-size:${lang === "es" ? 28 : 31}pt;line-height:1.05;margin-top:.16in;max-width:${lang === "es" ? 6.4 : 5.6}in;letter-spacing:-0.015em}
.hero .lede{font-size:12.5pt;line-height:1.4;margin-top:.1in;max-width:${lang === "es" ? 5.6 : 4.9}in}
.body{position:absolute;left:${BLEED + 0.5}in;right:${BLEED + 0.5}in;top:${BLEED + heroH + (tabs ? 0.22 : 0.3)}in}
h2{font-size:16pt;font-weight:800;margin-bottom:.12in}
.services{display:grid;grid-template-columns:1fr 1fr;gap:${tabs || lang === "es" ? 0.12 : 0.16}in .35in;margin-bottom:${tabs || lang === "es" ? 0.22 : 0.3}in}
.svc{display:flex;gap:.13in;align-items:flex-start}
.svc .ic{flex:none;width:.44in;height:.44in;border-radius:50%;background:#4E3558;color:#F9C74F;display:grid;place-items:center}
.svc .icon{width:.27in;height:.27in}
.svc h3{font-size:12pt;font-weight:700}
.svc p{text-wrap:pretty;font-size:10pt;line-height:1.3;margin-top:.02in;color:#3D2E45}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:.3in;list-style:none;counter-reset:s}
.steps li{counter-increment:s;position:relative;padding-left:.48in}
.steps li::before{content:counter(s);position:absolute;left:0;top:0;width:.36in;height:.36in;border-radius:50%;background:#F3A33A;display:grid;place-items:center;font:700 14pt "Bitter",serif;color:#2E2236}
.steps h3{font-size:11.5pt;font-weight:700}
.steps p{font-size:10pt;line-height:1.3;margin-top:.03in;color:#3D2E45}
.cta{position:absolute;left:0;right:0;bottom:${tabs ? 1.5 + BLEED : 0.72 + BLEED}in;height:${tabs ? 1.7 : 2.05}in;background:#B5400F;color:#fff}
.cta .in{position:absolute;inset:0 ${BLEED + 0.5}in ${tabs ? 0.04 : 0.2}in;display:flex;align-items:center;justify-content:space-between;gap:.4in}
.cta h2{font-size:${tabs ? 22 : 24}pt;margin:0 0 .06in;color:#fff}
.cta p{font-size:${tabs ? 11 : 11.5}pt;line-height:1.35;max-width:4.6in}
.cta .price{font-weight:700;margin-top:.04in}
.cta .slot{margin-top:${tabs ? 0.08 : 0.12}in;font-size:13pt;color:#fff}
.cta .slot__number{font-size:${tabs ? 19 : 20}pt}
.cta .slot__label{color:#F4E2DB}
.cta .slot__email{color:#fff;flex-basis:auto;margin-left:.12in;padding-left:.2in;border-left:1px solid rgba(255,255,255,.55)}
html[lang=es] .cta .slot{font-size:10.5pt}
html[lang=es] .cta .slot__number{font-size:18pt}
html[lang=es] .cta .slot__email{margin-left:.06in;padding-left:.1in}
.cta .qr{width:${tabs ? 1.3 : 1.45}in;height:${tabs ? 1.3 : 1.45}in;padding:${tabs ? 0.14 : 0.157}in}
.foot{position:absolute;left:0;right:0;bottom:0;height:${0.72 + BLEED}in;background:#2E2236;color:#FBF3E4}
.foot .ridge{position:absolute;left:0;right:0;top:-0.3in;height:.32in;color:#2E2236}
.foot .ridge svg{display:block;width:100%;height:100%}
.foot .in{position:absolute;left:${BLEED + 0.5}in;right:${BLEED + 0.5}in;top:.13in;font-size:9.5pt;line-height:1.4}
.foot b{color:#F9C74F}
.foot .line{display:flex;justify-content:space-between;align-items:baseline;gap:.3in}
.foot .web{font-size:10.5pt;font-weight:700;white-space:nowrap}
.foot .small{font-size:8pt;color:#DCD4CA}
.tabs{position:absolute;left:0;right:0;bottom:0;height:${1.5 + BLEED}in;background:#fff;border-top:1px dashed #8A7A80}
.tabs .row{position:absolute;left:${BLEED + 0.25}in;right:${BLEED + 0.25}in;top:0;bottom:0;display:grid;grid-template-columns:repeat(8,1fr)}
.tab{border-left:1px dashed #8A7A80;display:flex;flex-direction:column;align-items:center;text-align:center;padding:.12in .06in 0}
.tab:first-child{border-left:0}
.tab .qr{width:.74in;height:.74in;padding:.08in}
.tab b{display:block;font:800 7.5pt "Bitter",serif;margin-top:.04in}
.tab span{display:block;font-size:8.5pt;font-weight:700;line-height:1.2;margin-top:.02in}
.tab .tsvc{font-size:7pt;font-weight:500;color:#5C4A62;margin-top:.01in}
.scissors{position:absolute;left:${BLEED + 0.14}in;top:.03in;font-size:10pt;line-height:1;color:#5C4A62}`;
  const svcs = f.services.map((s) => `<div class="svc"><span class="ic">${icon(s.icon)}</span><div><h3>${s.title}</h3><p>${s.text}</p></div></div>`).join("");
  const steps = f.steps.map((s) => `<li><h3>${s.title}</h3><p>${s.text}</p></li>`).join("");
  const tabRow = Array.from({ length: 8 }, () => `<div class="tab"><div class="qr">${qr(lang)}</div><b>${business.name}</b><span>${hasPhone ? business.phone : c.scan}</span><span class="tsvc">${c.tabService}</span></div>`).join("");
  const inner = `
  <div class="hero">
    <div class="art-wrap">${hero({ w: 8.5 + 2 * BLEED, h: artH, rr: 300 })}</div>
    <div class="text">
      <div class="lockup">${mark()}<span class="wordmark">${business.name}</span></div>
      <h1>${f.headline}</h1>
      <p class="lede">${f.lede}</p>
    </div>
  </div>
  <div class="body">
    <h2>${f.servicesHeading}</h2>
    <div class="services">${svcs}</div>
    <h2>${f.stepsHeading}</h2>
    <ol class="steps">${steps}</ol>
  </div>
  <div class="cta"><div class="in">
    <div><h2>${f.ctaHeading}</h2><p>${f.ctaText}</p><p class="price">${c.priceFirst}<br>${c.bilingual}.</p>${hasPhone ? slot(c, { row: true }) : ""}</div>
    <div class="qr">${qr(lang)}</div>
  </div></div>
  ${tabs
    ? `<div class="tabs"><span class="scissors" aria-hidden="true">✂</span><div class="row">${tabRow}</div></div>`
    : `<div class="foot"><div class="ridge">${footerRidge}</div><div class="in"><div class="line"><span><b>${f.townsLabel}:</b> ${towns(lang)}</span><span class="web">${siteUrl}</span></div><span class="small">${f.smallPrint}</span></div></div>`}`;
  return { name: `flyer${tabs ? "-tearoff" : ""}-${lang}`, w: 8.5, h: 11, html: doc(8.5, 11, css, [sheet(8.5, 11, inner)], lang) };
}

// ---------- 3. postcard (6 x 4) for realtors / property managers ----------
function postcard(lang) {
  const c = copy[lang], p = c.postcard;
  const artH = 2.325 + BLEED; // the whole range plus sky, clear of the subhead
  const css = `
.front{background:linear-gradient(180deg,#FDF3DC 0%,#FBE3B8 40%,#F6C48E 72%,#EAA07C 100%)}
.front .art-wrap{position:absolute;left:0;right:0;bottom:0;height:${artH}in}
.front .text{position:absolute;left:${BLEED + 0.3}in;right:${BLEED + 0.3}in;top:${BLEED + 0.28}in}
.lockup{display:flex;align-items:center;gap:.08in}
.front .mark{width:.48in;height:.32in}
.front .wordmark{font-weight:800;font-size:13pt}
.front h1{font-weight:800;font-size:${lang === "es" ? 17 : 19}pt;line-height:1.08;margin-top:.14in;max-width:4.9in}
.front .sub{font-size:10pt;margin-top:.06in;font-weight:600;text-wrap:balance}
.front .fcontact{position:absolute;left:${BLEED + 0.3}in;bottom:${BLEED + 0.72}in;font-size:10.5pt;font-weight:700;color:#FBF3E4;white-space:nowrap}
.back{background:#fff}
.back .left{position:absolute;left:${BLEED + 0.25}in;top:${BLEED + 0.25}in;bottom:${BLEED + 0.7}in;width:2.65in}
.back .mark{width:.39in;height:.26in}
.back .wordmark{font-weight:800;font-size:10.5pt}
.back .body{font-size:8.5pt;line-height:1.35;margin-top:.08in}
.back ul{font-size:8.5pt;line-height:1.35;margin:.05in 0 0 .14in}
.back .line{text-wrap:balance;font-size:8pt;line-height:1.35;margin-top:.06in;font-weight:600}
.back .cta{margin-top:.16in;display:flex;align-items:center;gap:.12in}
.back .qr{width:.9in;height:.9in;padding:.097in;border:1px solid #E4D8C8}
.back .slot{font-size:9pt;color:#B5400F}
.back .slot__number{font-size:12pt;color:#2E2236}
.back .slot__email{font-size:8.5pt;margin-top:.01in;color:#4E3558}
.back .other{font-size:8pt;color:#5C4A62;margin-top:.04in;font-weight:600}
.back .url{position:absolute;left:0;bottom:0;font-size:8.5pt;font-weight:700;color:#4E3558}
.back .divider{position:absolute;left:${BLEED + 3.05}in;top:${BLEED + 0.35}in;bottom:${BLEED + 0.8}in;border-left:1px solid #E3D3BD}
.back .postage{position:absolute;right:${BLEED + 0.25}in;top:${BLEED + 0.25}in;width:.8in;height:.95in;border:1px dashed #B8A9AE;display:grid;place-items:center;font-size:7pt;color:#6B5C63;text-transform:uppercase;letter-spacing:.06em}`;
  const front = sheet(6, 4, `
  <div class="art-wrap">${hero({ w: 6 + 2 * BLEED, h: artH, rr: 470 })}</div>
  <div class="text"><div class="lockup">${mark()}<span class="wordmark">${business.name}</span></div><h1>${p.headline}</h1><p class="sub">${p.sub}</p></div>
  ${hasPhone ? `<p class="fcontact">${c.callOrText} ${business.phone} · ${siteUrl}</p>` : ""}`, "front");
  const back = sheet(6, 4, `
  <div class="left">
    <div class="lockup">${mark()}<span class="wordmark">${business.name}</span></div>
    <p class="body">${p.body}</p>
    <ul>${p.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
    <p class="line">${p.line}</p>
    <div class="cta"><div class="qr">${qr(lang)}</div><div>${slot(c, { arrow: "←" })}<p class="other" lang="${lang === "en" ? "es" : "en"}">${p.otherLang}</p></div></div>
    <p class="url">${siteUrl}</p>
  </div>
  <div class="divider"></div>
  <div class="postage">${p.postage}</div>`, "back");
  return { name: `postcard-${lang}`, w: 6, h: 4, html: doc(6, 4, css, [front, back], lang) };
}

// ---------- 4. vehicle magnet (24 x 12), bilingual, phone required ----------
function magnet() {
  const m = copy.en.magnet;
  // 24 in is far wider than the art at any height that clears the text, so the
  // range sits at the right and tapers into foothills under the text. Every
  // line ends above the sun's rays (about 9.6 in down from the top edge).
  // Read from about 20 ft: the phone has the tallest digits (about 1.9 in), the
  // web address comes next (about 1.5 in), and "Junk removal" sits beside the
  // mark under the name to leave room for both.
  const bandH = 2.375 + BLEED;
  const css = `
.mag .safe{position:absolute;left:${BLEED + 0.9}in;right:${BLEED + 0.9}in;top:${BLEED + 0.45}in}
.mag .lockup{display:flex;align-items:center;gap:.45in}
.mag .mark{width:4.35in;height:2.9in}
.mag .name{display:flex;flex-direction:column}
.mag .wordmark{font-weight:800;font-size:140pt;letter-spacing:-0.02em;line-height:.95}
.mag .l1{font-size:92pt;font-weight:700;line-height:1;margin-top:.15in}
.mag .l2{font-size:88pt;font-weight:700;color:#B5400F;line-height:1.1;margin-top:.1in}
.mag .phone{margin-top:-.1in;font-size:190pt;line-height:1}
.mag .phone .slot__label{display:none}
.mag .web{font-size:156pt;font-weight:700;color:#4E3558;line-height:1;letter-spacing:-0.01em;white-space:nowrap;margin-top:-.26in}
.mag .proof-slot{height:2.2in;width:16in;font-size:64pt;border-width:6px;margin:.3in 0 .2in;color:#5C4A62}
.mag .band{position:absolute;left:0;right:0;bottom:0;height:${bandH}in}`;
  const phone = hasPhone ? `<div class="phone">${slot(copy.en, { email: false })}</div>` : `<div class="proof-slot">${m.phoneProof}</div>`;
  const inner = `
  <div class="safe">
    <div class="lockup">${mark()}<div class="name"><span class="wordmark">${business.name}</span><span class="l1">${m.line1}</span></div></div>
    <p class="l2" lang="es">${m.line2}</p>
    ${phone}
    <p class="web">${siteUrl}</p>
  </div>
  <div class="band">${hero({ w: 24 + 2 * BLEED, h: bandH, anchor: "right", rr: 980 })}</div>`;
  return { name: "vehicle-magnet", w: 24, h: 12, html: doc(24, 12, css, [sheet(24, 12, inner, "mag")]), needsPhone: true };
}

// ---------- render ----------
const oneSided = businessCardOneSided();
const pieces = [businessCard(), oneSided, averySheetOneSided(oneSided), flyer("en"), flyer("es"), flyer("en", true), flyer("es", true), postcard("en"), postcard("es"), magnet()];
const outBuild = path.join(here, "build");
const outPrint = path.join(here, "print");
const outPrev = path.join(here, "previews");
for (const d of [outBuild, outPrint, outPrev]) fs.mkdirSync(d, { recursive: true });
for (const d of [outPrint, outPrev]) for (const f of fs.readdirSync(d)) fs.rmSync(path.join(d, f));

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
for (const piece of pieces) {
  const proof = piece.needsPhone ? !hasPhone : !estimateLive;
  const base = piece.name + (proof ? "-PROOF" : "");
  const htmlPath = path.join(outBuild, piece.name + ".html");
  fs.writeFileSync(htmlPath, piece.html);
  const bleed = piece.bleed ?? BLEED;
  const dpi = Math.min(300, 1800 / piece.w);
  const page = await browser.newPage({ deviceScaleFactor: dpi / 96, viewport: { width: Math.ceil((piece.w + 2 * bleed) * 96), height: Math.ceil((piece.h + 2 * bleed) * 96 * 2) } });
  await page.goto(pathToFileURL(htmlPath).href);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(outPrint, base + ".pdf"), preferCSSPageSize: true, printBackground: true });
  const sheets = await page.$$(".sheet");
  for (const [i, el] of sheets.entries()) {
    const box = await el.boundingBox();
    const b = bleed * 96;
    const side = sheets.length > 1 ? (i === 0 ? "-front" : "-back") : "";
    await page.screenshot({ path: path.join(outPrev, `${base}${side}.jpg`), type: "jpeg", quality: 82, clip: { x: box.x + b, y: box.y + b, width: box.width - 2 * b, height: box.height - 2 * b } });
  }
  await page.close();
  console.log(`${proof ? "PROOF " : "ready "} ${base}.pdf  (${piece.w} x ${piece.h} in${bleed ? ` + ${bleed}in bleed` : ", no bleed"})`);
}
await browser.close();
if (!estimateLive) console.log("\nNo phone or formspreeId in src/_data/business.json: the QR leads to a 'coming soon' contact page. Files are marked -PROOF; don't send them to print yet.");
