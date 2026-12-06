// Renders the 1200x630 social preview image (Open Graph / Twitter card) to
// src/_includes/img/social-card.png. The mountains are read straight from the
// hero variant of src/_includes/components/organ-mountains.njk so the card
// always matches the site's art. Run with: node scripts/make-social-card.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const njk = fs.readFileSync(path.join(root, 'src/_includes/components/organ-mountains.njk'), 'utf8');
const hero = njk.match(/<svg class="mountains" [^>]*>([\s\S]*?)<\/svg>/);
if (!hero) throw new Error('Could not find the hero <svg> in organ-mountains.njk');
const heroInner = hero[1];

const W = 1200;
const H = 630;
// Hero art is 1440x360. Draw it at 1:1 along the bottom, cropped to a 1200-wide
// window (x 40-1240) so the sun (x 640) lands in the middle of the card.
const artH = 360;
const artY = H - artH;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fdf3dc"/>
      <stop offset="0.4" stop-color="#fbe3b8"/>
      <stop offset="0.72" stop-color="#f6c48e"/>
      <stop offset="1" stop-color="#eaa07c"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <svg x="0" y="${artY}" width="${W}" height="${artH}" viewBox="40 0 1200 360">
    ${heroInner}
  </svg>
  <g fill="#2e2236" text-anchor="middle">
    <text x="${W / 2}" y="150" font-family="Rockwell, 'Roboto Slab', 'Museo Slab', Georgia, serif" font-size="96" font-weight="700" letter-spacing="-1">El Sol Cleanouts</text>
    <text x="${W / 2}" y="214" font-family="'Avenir Next', Avenir, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" font-size="36" font-weight="600">Cleanouts in Las Cruces, NM · Se habla español</text>
  </g>
</svg>`;

const out = path.join(root, 'src/_includes/img/social-card.png');
fs.mkdirSync(path.dirname(out), { recursive: true });
const info = await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(out);
console.log(`Wrote ${path.relative(root, out)} (${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB)`);
