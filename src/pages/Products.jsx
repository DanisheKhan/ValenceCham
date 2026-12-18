import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { families } from "@/data/families";
import { industries } from "@/data/industries";
import {
  getProductsByFamily,
  getProductsByIndustry,
  matchesProductQuery,
} from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { TracingBeam } from "@/components/ui/tracing-beam";
import { ProductRow } from "@/components/products/ProductCard";

export function Products() {
  const lang = useLang();
  const copy = useTranslations();
  const prefersReduced = useReducedMotion();

  const [view, setView] = useState("family"); // "family" | "industry"
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    if (view === "family") {
      return families
        .map((family) => {
          const allProducts = getProductsByFamily(family.slug);
          const filtered = allProducts.filter((product) =>
            matchesProductQuery(product, query, lang),
          );
          return {
            slug: family.slug,
            title: getLocalized(family.name, lang),
            description: getLocalized(family.description, lang),
            link: localePath(lang, `/products/${family.slug}`),
            linkLabel: copy.products.viewFamily,
            products: filtered,
          };
        })
        .filter((group) => group.products.length > 0);
    }

    return industries
      .map((industry) => {
        const allProducts = getProductsByIndustry(industry.slug);
        const filtered = allProducts.filter((product) =>
          matchesProductQuery(product, query, lang),
        );
        return {
          slug: industry.slug,
          title: getLocalized(industry.name, lang),
          description: getLocalized(industry.prompt, lang),
          link: localePath(lang, `/industries/${industry.slug}`),
          linkLabel: copy.products.viewIndustry,
          products: filtered,
        };
      })
      .filter((group) => group.products.length > 0);
  }, [view, query, lang, copy.products.viewFamily, copy.products.viewIndustry]);

  function handleTabKeyDown(event) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setView((prev) => (prev === "family" ? "industry" : "family"));
    }
  }

  return (
    <>
      <SEO title={copy.products.title} description={copy.products.description} />

      <Section tone="white" spacing="hero">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.14em] text-green-700 uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
            {copy.products.heading}
          </h1>
          <p className="mt-3 text-sm font-medium text-green-700">
            {copy.products.subtitle}
          </p>
          <TextGenerateEffect
            words={copy.products.intro}
            staggerDelay={0.025}
            className="mt-4 text-base leading-relaxed text-brand-muted"
          />
        </div>

        {/* Minimal view switch + client-side search */}
        <div className="mt-10 flex flex-col gap-4 border-y border-border py-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label={copy.products.viewModeLabel}
            onKeyDown={handleTabKeyDown}
            className="inline-flex w-fit rounded-xl border border-border bg-green-50 p-1"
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
                  onClick={() => setView(tab.id)}
                  className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 ${
                    selected
                      ? "text-green-900"
                      : "text-brand-muted hover:text-green-700"
                  }`}
                >
                  {selected &&
                    (prefersReduced ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg border border-border bg-white"
                      />
                    ) : (
                      <motion.span
                        layoutId="vc-products-tab"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg border border-border bg-white shadow-[0_1px_2px_rgba(18,51,43,0.06)]"
                      />
                    ))}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="product-search" className="sr-only">
              {copy.products.searchLabel}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-brand-muted"
              aria-hidden="true"
            />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.products.searchPlaceholder}
              className="block h-10 w-full rounded-xl border border-border bg-white pr-9 pl-10 text-sm text-green-900 placeholder:text-brand-muted/80 transition-colors focus:border-green-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-700"
            />
            {query && (
              <button
                type="button"
                aria-label={copy.products.searchClear}
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-brand-muted hover:bg-green-50 hover:text-green-700"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Grouped minimal hairline rows inside Aceternity TracingBeam */}
        <TracingBeam className="mt-12">
          <div
            id="products-catalog-panel"
            role="tabpanel"
            aria-labelledby={`tab-${view}`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-14"
              >
                {groups.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-green-50 px-6 py-10 text-center text-sm text-brand-muted">
                    {copy.products.noResults}
                  </p>
                ) : (
                  groups.map((group) => (
                    <section
                      key={group.slug}
                      aria-labelledby={`group-${group.slug}`}
                    >
                      <div className="flex flex-col gap-3 border-b border-green-700/20 pb-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl">
                          <h2
                            id={`group-${group.slug}`}
                            className="text-xl font-semibold text-green-900 sm:text-2xl"
                          >
                            {group.title}
                          </h2>
                          <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                            {group.description}
                          </p>
                        </div>
                        <Link
                          to={group.link}
                          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 transition-colors hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                        >
                          {group.linkLabel}
                          <ArrowRight className="size-4" aria-hidden="true" />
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
        </TracingBeam>
      </Section>
    </>
  );
}
