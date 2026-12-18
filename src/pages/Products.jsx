import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { families } from "@/data/families";
import { industries } from "@/data/industries";
import {
  getProductsByFamily,
  getProductsByIndustry,
  getPublishedProducts,
  matchesProductQuery,
} from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/ui/Section";
import { ProductRow } from "@/components/products/ProductCard";
import { cn } from "@/lib/utils";

const SHORT_FAMILY_LABELS = {
  "fuel-additives": { pl: "Dodatki do paliw", en: "Fuel additives" },
  "refinery-chemicals": { pl: "Rafineria", en: "Refinery" },
  "oil-gas-production-chemicals": { pl: "Ropa i gaz", en: "Oil & gas" },
  "petrochemical-process-chemicals": { pl: "Petrochemia", en: "Petrochemicals" },
  "organometallic-catalysts-crosslinkers": {
    pl: "Metaloorganiczne",
    en: "Organometallics",
  },
  "other-specialty-chemicals": {
    pl: "Inne specjalistyczne",
    en: "Other specialties",
  },
};

const SHORT_INDUSTRY_LABELS = {
  "fuel-blending-distribution": { pl: "Paliwa", en: "Fuels" },
  "coatings-inks-adhesives": { pl: "Powłoki i kleje", en: "Coatings & adhesives" },
  "resins-polymers": { pl: "Żywice i polimery", en: "Resins & polymers" },
  "refining-petrochemicals": { pl: "Rafinacja", en: "Refining" },
  "oil-gas-production": { pl: "Ropa i gaz", en: "Oil & gas" },
  lubricants: { pl: "Środki smarne", en: "Lubricants" },
  "pulp-paper-textiles": { pl: "Papier i tekstylia", en: "Paper & textiles" },
  "chemical-synthesis": { pl: "Synteza chemiczna", en: "Chemical synthesis" },
};

export function Products() {
  const lang = useLang();
  const copy = useTranslations();
  const prefersReduced = useReducedMotion();

  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("view") === "industry" ? "industry" : "family";
  const [selectedSlug, setSelectedSlug] = useState("all");
  const [query, setQuery] = useState("");

  function setViewMode(nextView) {
    setSelectedSlug("all");
    if (nextView === "industry") {
      setSearchParams({ view: "industry" }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  const totalProducts = getPublishedProducts().length;

  const filterChips = useMemo(() => {
    const source = view === "family" ? families : industries;
    const labels = view === "family" ? SHORT_FAMILY_LABELS : SHORT_INDUSTRY_LABELS;
    return source.map((item) => ({
      slug: item.slug,
      label: getLocalized(labels[item.slug] ?? item.name, lang),
      fullLabel: getLocalized(item.name, lang),
      count:
        view === "family"
          ? getProductsByFamily(item.slug).length
          : getProductsByIndustry(item.slug).length,
    }));
  }, [view, lang]);

  const groups = useMemo(() => {
    if (view === "family") {
      return families
        .filter((f) => selectedSlug === "all" || f.slug === selectedSlug)
        .map((family) => {
          const filtered = getProductsByFamily(family.slug).filter((product) =>
            matchesProductQuery(product, query, lang),
          );
          return {
            slug: family.slug,
            title: getLocalized(family.name, lang),
            link: localePath(lang, `/products/${family.slug}`),
            linkLabel: copy.products.viewFamily,
            products: filtered,
          };
        })
        .filter((group) => group.products.length > 0);
    }

    return industries
      .filter((i) => selectedSlug === "all" || i.slug === selectedSlug)
      .map((industry) => {
        const filtered = getProductsByIndustry(industry.slug).filter((product) =>
          matchesProductQuery(product, query, lang),
        );
        return {
          slug: industry.slug,
          title: getLocalized(industry.name, lang),
          link: localePath(lang, `/industries/${industry.slug}`),
          linkLabel: copy.products.viewIndustry,
          products: filtered,
        };
      })
      .filter((group) => group.products.length > 0);
  }, [view, selectedSlug, query, lang, copy.products.viewFamily, copy.products.viewIndustry]);

  function handleTabKeyDown(event) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setViewMode(view === "family" ? "industry" : "family");
    }
  }

  return (
    <>
      <SEO title={copy.products.title} description={copy.products.description} />

      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.products.heading}
        subtitle={copy.products.subtitle}
        description={copy.products.intro}
      />

      <Section tone="white" spacing="tight">
        {/* Clean underline tabs + crisp rounded-lg search (matches Header & QuoteForm) */}
        <div className="flex flex-col gap-4 border-b border-border sm:flex-row sm:items-end sm:justify-between">
          <div
            role="tablist"
            aria-label={copy.products.viewModeLabel}
            onKeyDown={handleTabKeyDown}
            className="flex items-center gap-6"
          >
            {[
              { id: "family", label: copy.products.tabFamily },
              { id: "industry", label: copy.products.tabIndustry },
            ].map((tab) => {
              const selected = view === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls="products-catalog-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setViewMode(tab.id)}
                  className={cn(
                    "relative pb-3.5 text-sm whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700",
                    selected
                      ? "font-semibold text-green-900"
                      : "font-medium text-brand-muted hover:text-green-900",
                  )}
                >
                  <span>{tab.label}</span>
                  {selected &&
                    (prefersReduced ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-px h-[2px] bg-green-700"
                      />
                    ) : (
                      <motion.span
                        layoutId="vc-products-underline"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 260, damping: 32 }}
                        className="absolute inset-x-0 -bottom-px h-[2px] bg-green-700"
                      />
                    ))}
                </button>
              );
            })}
          </div>

          <div className="relative mb-2.5 w-full sm:w-72">
            <label htmlFor="product-search" className="sr-only">
              {copy.products.searchLabel}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-brand-muted"
              aria-hidden="true"
            />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.products.searchPlaceholder}
              className="block h-10 w-full rounded-lg border border-border bg-[#F8FCFA] pr-9 pl-9 text-sm text-green-900 placeholder:text-brand-muted/75 transition-[border-color,background-color,box-shadow] duration-200 hover:border-green-700/35 focus:border-green-700 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700/15"
            />
            {query && (
              <button
                type="button"
                aria-label={copy.products.searchClear}
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-brand-muted transition-colors hover:bg-green-100 hover:text-green-900"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Single balanced row of crisp, untruncated rounded-lg filter buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedSlug("all")}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
              selectedSlug === "all"
                ? "border-green-700 bg-green-700 text-white"
                : "border-border bg-white text-green-900 hover:border-green-700/40 hover:bg-green-50",
            )}
          >
            <span>{lang === "pl" ? "Wszystkie" : "All"}</span>
            <span
              className={cn(
                "tabular-nums text-[0.6875rem]",
                selectedSlug === "all" ? "text-white/85" : "text-green-700",
              )}
            >
              {totalProducts}
            </span>
          </button>

          {filterChips.map((chip) => {
            const active = selectedSlug === chip.slug;
            return (
              <button
                key={chip.slug}
                type="button"
                title={chip.fullLabel}
                onClick={() => setSelectedSlug(active ? "all" : chip.slug)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
                  active
                    ? "border-green-700 bg-green-700 text-white"
                    : "border-border bg-white text-green-900 hover:border-green-700/40 hover:bg-green-50",
                )}
              >
                <span>{chip.label}</span>
                <span
                  className={cn(
                    "tabular-nums text-[0.6875rem]",
                    active ? "text-white/85" : "text-green-700",
                  )}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grouped minimal hairline rows */}
        <div
          id="products-catalog-panel"
          role="tabpanel"
          aria-labelledby={`tab-${view}`}
          className="mt-10 pb-8"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${view}-${selectedSlug}`}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-12"
            >
              {groups.length === 0 ? (
                <p className="rounded-xl border border-border bg-green-50 px-6 py-10 text-center text-sm text-brand-muted">
                  {copy.products.noResults}
                </p>
              ) : (
                groups.map((group) => (
                  <section
                    key={group.slug}
                    aria-labelledby={`group-${group.slug}`}
                    className="[content-visibility:auto] [contain-intrinsic-size:auto_320px]"
                  >
                    <div className="flex flex-col gap-2 border-b border-green-700/20 pb-3.5 sm:flex-row sm:items-end sm:justify-between">
                      <h2
                        id={`group-${group.slug}`}
                        className="text-xl font-semibold tracking-[-0.02em] text-green-900"
                      >
                        {group.title}
                      </h2>
                      <Link
                        to={group.link}
                        className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 transition-colors hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                      >
                        {group.linkLabel}
                        <ArrowRight
                          className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>

                    <ul className="divide-y divide-border">
                      {group.products.map((product) => (
                        <ProductRow
                          key={`${group.slug}-${product.slug}`}
                          product={product}
                        />
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </Section>
    </>
  );
}
