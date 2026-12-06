// Flattens the English and Spanish service landing pages (CMS files
// service_pages.json / service_pages_es.json) into one list so a single
// template (src/service-page.njk) can paginate over both languages. Each
// entry carries its twin's slug in the other language, matched by `key`.
import { readFileSync } from "node:fs";

const read = (file) =>
  JSON.parse(readFileSync(new URL(`./${file}`, import.meta.url), "utf8")).list || [];

export default function () {
  const byLang = { en: read("service_pages.json"), es: read("service_pages_es.json") };
  const other = { en: "es", es: "en" };
  return Object.entries(byLang).flatMap(([lang, pages]) =>
    pages.map((page) => ({
      ...page,
      lang,
      twinSlug: (byLang[other[lang]].find((p) => p.key === page.key) || {}).slug || null,
    }))
  );
}
