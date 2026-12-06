// Flattens the English and Spanish service landing pages (CMS files
// service_pages.json / service_pages_es.json) into one list so a single
// template (src/service-page.njk) can paginate over both languages. Each
// entry carries its twin's slug in the other language, matched by `key`.
//
// CMS input is cleaned here so a typo can't break the build: slugs are
// normalized (accents and spaces stripped), entries with no usable slug are
// dropped, and a repeated slug keeps only the first entry.
import { readFileSync } from "node:fs";

const read = (file) =>
  JSON.parse(readFileSync(new URL(`./${file}`, import.meta.url), "utf8")).list || [];

const slugify = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const clean = (pages, lang) => {
  const seen = new Set();
  return pages
    .filter((page) => page && typeof page === "object")
    .map((page) => ({ ...page, slug: slugify(page.slug || page.title) }))
    .filter((page) => {
      if (!page.slug) return false;
      if (seen.has(page.slug)) {
        console.warn(`[servicePageList] Skipping duplicate ${lang} slug "${page.slug}"`);
        return false;
      }
      seen.add(page.slug);
      return true;
    });
};

export default function () {
  const byLang = {
    en: clean(read("service_pages.json"), "en"),
    es: clean(read("service_pages_es.json"), "es"),
  };
  const other = { en: "es", es: "en" };
  return Object.entries(byLang).flatMap(([lang, pages]) =>
    pages.map((page) => {
      const twin = page.key ? byLang[other[lang]].find((p) => p.key === page.key) : null;
      return { ...page, lang, twinSlug: twin ? twin.slug : null };
    })
  );
}
