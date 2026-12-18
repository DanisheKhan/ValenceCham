import { families } from "@/data/families";
import { industries } from "@/data/industries";
import { products } from "@/data/products";
import { documents } from "@/data/documents";
import { milestones } from "@/data/milestones";
import { getLocalized, isCurrentDoc, isPublished } from "@/lib/visibility";

export function getPublishedProducts() {
  return products.filter(isPublished);
}

export function getFeaturedFamilies() {
  return families.filter((family) => family.featured);
}

export function getFamilyBySlug(slug) {
  return families.find((family) => family.slug === slug) ?? null;
}

export function getIndustryBySlug(slug) {
  return industries.find((industry) => industry.slug === slug) ?? null;
}

export function getProductsByFamily(familySlug) {
  return getPublishedProducts().filter((product) => product.family === familySlug);
}

export function getProductsByIndustry(industrySlug) {
  return getPublishedProducts().filter((product) =>
    product.industries.includes(industrySlug),
  );
}

export function getProductBySlugs(familySlug, productSlug) {
  return (
    getPublishedProducts().find(
      (product) => product.family === familySlug && product.slug === productSlug,
    ) ?? null
  );
}

export function getProductBySlug(productSlug) {
  return getPublishedProducts().find((product) => product.slug === productSlug) ?? null;
}

export function getProductPath(lang, product) {
  return `/${lang}/products/${product.family}/${product.slug}`;
}

export function getCurrentDocuments(source = documents) {
  return (source ?? []).filter(isCurrentDoc);
}

export function getPublishedMilestones() {
  return [...milestones]
    .filter(isPublished)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export function matchesProductQuery(product, query, lang) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  const family = getFamilyBySlug(product.family);
  const industryHaystack = (product.industries ?? [])
    .map((slug) => {
      const ind = getIndustryBySlug(slug);
      return ind ? `${ind.name?.en ?? ""} ${ind.name?.pl ?? ""}` : "";
    })
    .join(" ");

  const haystack = [
    getLocalized(product.name, lang),
    product.name?.en ?? "",
    product.name?.pl ?? "",
    getLocalized(product.application, lang),
    product.application?.en ?? "",
    product.application?.pl ?? "",
    family?.name?.en ?? "",
    family?.name?.pl ?? "",
    industryHaystack,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalized);
}

export function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  return getProductsByFamily(product.family)
    .filter((item) => item.slug !== product.slug)
    .slice(0, limit);
}
