import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { SITE_URL } from "../src/data/company.js";
import { families } from "../src/data/families.js";
import { industries } from "../src/data/industries.js";
import { products } from "../src/data/products.js";

const BASE = SITE_URL.replace(/\/$/, "");
const LANGS = ["pl", "en"];

const staticRoutes = [
  "",
  "/company",
  "/products",
  ...families.map((family) => `/products/${family.slug}`),
  ...products
    .filter((product) => product.status !== "draft")
    .map((product) => `/products/${product.family}/${product.slug}`),
  "/industries",
  ...industries.map((industry) => `/industries/${industry.slug}`),
  "/manufacturing",
  "/manufacturing/quality-documents",
  "/contact",
  "/privacy",
];

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

const urlEntries = [];

for (const route of staticRoutes) {
  const plUrl = `${BASE}/pl${route}`;
  const enUrl = `${BASE}/en${route}`;

  for (const lang of LANGS) {
    const loc = `${BASE}/${lang}${route}`;
    urlEntries.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <xhtml:link rel="alternate" hreflang="pl" href="${escapeXml(plUrl)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(plUrl)}" />
  </url>`);
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>
`;

const outputPath = resolve(process.cwd(), "public/sitemap.xml");
writeFileSync(outputPath, xml, "utf8");
console.log(`Generated ${outputPath} with ${urlEntries.length} URLs (${staticRoutes.length} routes x ${LANGS.length} languages).`);
