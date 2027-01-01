const { DateTime } = require("luxon");
const { createHash } = require("node:crypto");
const { readFileSync, existsSync } = require("node:fs");
const pluginRss = require("@11ty/eleventy-plugin-rss").default;
const pluginNavigation = require("@11ty/eleventy-navigation");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");
const { HtmlBasePlugin } = require("@11ty/eleventy");
const { imageSize } = require("./lib/image-size.cjs");

const isProduction = process.env.ELEVENTY_ENV === "production";
const outputDirectory = isProduction ? "docs" : "dev";

// Sites on a custom domain (the normal case) are served from "/". GitHub
// Pages project sites without one are served from "/<repo>/"; the workflow
// sets ELEVENTY_PATH_PREFIX for that case and HtmlBasePlugin rewrites
// root-relative URLs in the HTML, so templates can keep using "/about/".
const pathPrefix = process.env.ELEVENTY_PATH_PREFIX || "/";

// Content-address an asset so production caching can be immutable and
// far-future without ever serving a stale file after a deploy.
function contentHash(filePath) {
  if (!existsSync(filePath)) return "dev";
  return createHash("sha256").update(readFileSync(filePath)).digest("hex").slice(0, 12);
}

const assetFiles = {
  stylesheet: "src/_includes/css/index.css",
};
const assetPaths = {
  stylesheet: `/assets/css/index.${contentHash(assetFiles.stylesheet)}.css`,
};

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPlugin(pluginRss);
  eleventyConfig.addPlugin(pluginNavigation);

  eleventyConfig.setUseGitIgnore(false);
  eleventyConfig.ignores.add("**/.DS_Store");
  eleventyConfig.watchIgnores.add("**/.DS_Store");
  eleventyConfig.setDataDeepMerge(true);
  eleventyConfig.addGlobalData("assetPaths", assetPaths);

  eleventyConfig.addLayoutAlias("page", "layouts/page.njk");
  eleventyConfig.addLayoutAlias("post", "layouts/post.njk");

  // Accepts a Date (posts) or an ISO date string (CMS date fields in JSON).
  eleventyConfig.addFilter("readableDate", (dateObj, lang = "en") =>
    (dateObj instanceof Date
      ? DateTime.fromJSDate(dateObj, { zone: "utc" })
      : DateTime.fromISO(String(dateObj), { zone: "utc" }))
      .setLocale(lang)
      .toFormat(lang === "es" ? "d 'de' LLLL 'de' yyyy" : "LLLL d, yyyy")
  );

  // The service landing page (src/_data/servicePageList.js) for a language and
  // key, or null — used to link a services.json entry to its own page.
  eleventyConfig.addFilter("servicePageFor", (list, lang, key) =>
    (key && (list || []).find((p) => p.lang === lang && p.key === key)) || null
  );

  // Landing pages in one language that no service points to through its
  // detailKey (today: estate, the extra page). The footer and /services/ use
  // this so an extra page never loses its links when detailKeys change.
  eleventyConfig.addFilter("servicePageOrphans", (list, lang, services) => {
    const used = new Set((services || []).map((s) => s.detailKey).filter(Boolean));
    return (list || []).filter((p) => p.lang === lang && !used.has(p.key));
  });

  // The extra pages to link under one service's section on /services/: each
  // orphan goes under the FIRST service (in services.json order) whose landing
  // page names it as `related`, so it appears once even when several pages
  // relate to it (house and storage both relate to estate).
  eleventyConfig.addFilter("servicePageExtrasFor", (list, lang, services, key) => {
    const pages = (list || []).filter((p) => p.lang === lang);
    const byKey = new Map(pages.map((p) => [p.key, p]));
    const used = new Set((services || []).map((s) => s.detailKey).filter(Boolean));
    return pages.filter((orphan) => {
      if (used.has(orphan.key)) return false;
      const home = (services || []).find((s) => byKey.get(s.detailKey)?.related === orphan.key);
      return home && home.detailKey === key;
    });
  });

  // Posts in one language (posts default to "en"; src/posts/es/ sets "es").
  eleventyConfig.addFilter("byLang", (items, lang = "en") =>
    (items || []).filter((item) => (item.data.lang || "en") === lang)
  );

  // https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#valid-date-string
  eleventyConfig.addFilter("htmlDateString", (dateObj) =>
    DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat("yyyy-LL-dd")
  );

  eleventyConfig.addFilter("head", (array, n) => {
    if (n < 0) return array.slice(n);
    return array.slice(0, n);
  });

  eleventyConfig.addFilter("slugify", (str) => {
    if (!str) return "";
    // Strip accents first so "Desocupación" → "desocupacion", not "desocupaci-n".
    return String(str)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  });

  // During `npm start`, serve source images directly instead of copying
  // them into `dev/` on every rebuild. Production media is optimized by
  // the CI pipeline (scripts/optimize-media.mjs) after Eleventy runs.
  eleventyConfig.setServerPassthroughCopyBehavior("passthrough");
  eleventyConfig.addPassthroughCopy({ "src/_includes/img": "img" });
  eleventyConfig.addPassthroughCopy({
    [assetFiles.stylesheet]: assetPaths.stylesheet.slice(1),
  });
  eleventyConfig.addPassthroughCopy({ "src/_includes/favicons": "favicons" });
  // Self-hosted variable fonts (OFL-1.1), latin subset (covers Spanish accents,
  // ñ, ¿ ¡), copied straight out of node_modules. See global.scss @font-face.
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/bitter/files/bitter-latin-wght-normal.woff2":
      "assets/fonts/bitter-latin-wght-normal.woff2",
    "node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2":
      "assets/fonts/figtree-latin-wght-normal.woff2",
  });
  eleventyConfig.addPassthroughCopy("CNAME");
  eleventyConfig.addPassthroughCopy(".nojekyll");

  let markdownLibrary = markdownIt({
    html: true,
    breaks: true,
    linkify: true,
  }).use(markdownItAnchor, {
    permalink: markdownItAnchor.permalink.headerLink({ class: "direct-link", symbol: "#" }),
  });
  eleventyConfig.setLibrary("md", markdownLibrary);

  // Pages CMS saves rich-text fields as Markdown, in JSON files too. Existing
  // HTML passes through unchanged. Use `{{ value | markdown | safe }}`.
  const richText = markdownIt({ html: true, breaks: true, linkify: true });
  eleventyConfig.addFilter("markdown", (value) => richText.render(String(value ?? "")));

  // `<img src="{{ src }}" {% imageSize src %}>` → width/height attributes.
  eleventyConfig.addAsyncShortcode("imageSize", (src) => imageSize(src));

  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  return {
    templateFormats: ["md", "njk", "html", "liquid"],
    pathPrefix,
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: outputDirectory,
    },
  };
};
