import { lazy, Suspense, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { company } from "@/data/company";
import { families } from "@/data/families";
import { industries } from "@/data/industries";
import {
  getFeaturedFamilies,
  getProductsByFamily,
  getProductsByIndustry,
  getPublishedMilestones,
  getPublishedProducts,
} from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { CopyButton } from "@/components/ui/CopyButton";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { FamilyMotif } from "@/components/ui/FamilyMotif";
import { MoleculeVisual } from "@/components/ui/MoleculeVisual";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { DocumentationFlow } from "@/components/visuals/DocumentationFlow";
import { QuoteForm } from "@/components/forms/QuoteForm";

// Lazy-load Three.js + GSAP ScrollTrigger so initial HTML/CSS paints instantly
const MoleculeScene3D = lazy(() =>
  import("@/components/three/MoleculeScene3D").then((m) => ({
    default: m.MoleculeScene3D,
  })),
);

const PolandHubVisual = lazy(() =>
  import("@/components/three/PolandHubVisual").then((m) => ({
    default: m.PolandHubVisual,
  })),
);

export function Home() {
  const lang = useLang();
  const copy = useTranslations();
  const heroRef = useRef(null);

  const featuredFamilies = getFeaturedFamilies();
  const additionalFamilies = families.filter((f) => !f.featured);
  const totalProducts = getPublishedProducts().length;
  const latestMilestone = getPublishedMilestones()[0] ?? null;

  const marqueeItems = industries.map((industry) => ({
    to: localePath(lang, `/industries/${industry.slug}`),
    label: getLocalized(industry.name, lang),
    count: getProductsByIndustry(industry.slug).length,
  }));

  const industryItems = industries.map((industry) => {
    const count = getProductsByIndustry(industry.slug).length;
    return {
      to: localePath(lang, `/industries/${industry.slug}`),
      title: getLocalized(industry.name, lang),
      icon: industry.icon,
      meta: copy.products.itemCount(count),
    };
  });

  const stats = [
    { value: families.length, label: copy.home.statFamilies },
    { value: totalProducts, label: copy.home.statCategories },
    { value: industries.length, label: copy.home.statIndustries },
  ];

  return (
    <>
      <SEO title={copy.home.title} description={copy.home.description} />

      {/* 1. Studio Hero with interactive 3D chemistry stage & real catalog counters */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden border-b border-border bg-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(217,245,232,0.58),rgba(241,251,246,0.22)_34%,transparent_64%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 items-center gap-6 px-5 py-10 sm:px-6 md:py-12 lg:grid-cols-12 lg:gap-8 lg:px-8">
          <div className="lg:col-span-6">
            <Reveal y={10}>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/90 px-3.5 py-1 text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-mint ring-2 ring-green-700/20"
                />
                {copy.eyebrow}
              </div>
            </Reveal>

            <Reveal delay={0.08} y={14}>
              <h1 className="mt-6 text-[clamp(2.4rem,4.8vw,4.15rem)] font-semibold leading-[1.04] tracking-[-0.036em] text-green-900">
                {copy.home.heroHeading}
              </h1>
            </Reveal>

            <Reveal delay={0.16} y={12}>
              <p className="mt-5 max-w-md text-base leading-relaxed text-brand-muted">
                {copy.home.heroSub}
              </p>
            </Reveal>

            <Reveal delay={0.22} y={10}>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Button
                  to={localePath(lang, "/products")}
                  variant="primary"
                  size="lg"
                  className="rounded-full px-7 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5"
                >
                  {copy.home.heroPrimaryCta}
                </Button>
                <Link
                  to={localePath(lang, "/contact")}
                  className="group inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-green-700 transition-colors duration-300 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700"
                >
                  {copy.home.heroSecondaryCta}
                  <ChevronRight
                    className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </Reveal>

            {/* Real live catalog count-up metrics */}
            <Reveal delay={0.28} y={10}>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-5 border-t border-border/80 pt-6">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-[0.7rem] font-medium leading-snug text-brand-muted">
                      {stat.label}
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-green-900">
                      <CountUp to={stat.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Suspense
              fallback={
                <div className="flex h-[320px] items-center justify-center sm:h-[400px] lg:h-[500px]">
                  <MoleculeVisual compact className="h-36 w-52 opacity-70" />
                </div>
              }
            >
              <MoleculeScene3D triggerRef={heroRef} />
            </Suspense>
          </div>
        </div>

        {/* Bottom hero anchor: slow clickable industry marquee */}
        <div className="relative z-10 w-full shrink-0 border-t border-border/75 bg-white/80 backdrop-blur-[2px]">
          <InfiniteMovingCards items={marqueeItems} durationSeconds={92} />
        </div>
      </section>

      {/* 2. Featured product families — molecular motifs, category previews, spotlight & tilt */}
      <Section tone="white" ariaLabelledBy="featured-families-heading">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="featured-families-heading"
                className="text-2xl font-semibold tracking-[-0.028em] text-green-900 sm:text-3xl"
              >
                {copy.home.featuredHeading}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-muted">
                {copy.home.featuredIntro}
              </p>
            </div>
            <Link
              to={localePath(lang, "/products")}
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 transition-colors duration-300 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              {copy.home.viewAllProducts}
              <ArrowRight
                className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {featuredFamilies.map((family, idx) => {
            const familyProducts = getProductsByFamily(family.slug);
            const previewItems = familyProducts.slice(0, 3);
            return (
              <Reveal key={family.slug} delay={idx * 0.08} className="h-full">
                <InteractiveCard
                  as={Link}
                  to={localePath(lang, `/products/${family.slug}`)}
                  tilt
                  className="group flex h-full min-h-[260px] flex-col justify-between rounded-2xl p-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <FamilyMotif slug={family.slug} />
                      <span
                        aria-hidden="true"
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-green-50/70 text-green-700 transition-[background-color,border-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
                      >
                        <ArrowUpRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]" />
                      </span>
                    </div>

                    <h3 className="mt-6 text-xl font-semibold leading-snug tracking-[-0.02em] text-green-900 transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-green-700">
                      {getLocalized(family.name, lang)}
                    </h3>

                    {/* Compact preview chips of real included categories */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {previewItems.map((prod) => (
                        <span
                          key={prod.slug}
                          className="rounded-md bg-green-50 px-2 py-0.5 text-[0.6875rem] font-medium text-brand-muted transition-colors duration-300 group-hover:bg-green-100/80 group-hover:text-green-900"
                        >
                          {getLocalized(prod.name, lang)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border/75 pt-4 text-xs font-medium">
                    <span className="tabular-nums text-brand-muted">
                      {copy.products.itemCount(familyProducts.length)}
                    </span>
                    <span className="text-green-700 transition-transform duration-300 group-hover:translate-x-0.5">
                      {copy.products.viewFamily}
                    </span>
                  </div>
                </InteractiveCard>
              </Reveal>
            );
          })}
        </div>

        {/* Remaining 3 portfolios */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {additionalFamilies.map((family, idx) => {
            const count = getProductsByFamily(family.slug).length;
            return (
              <Reveal key={family.slug} delay={idx * 0.06}>
                <InteractiveCard
                  as={Link}
                  to={localePath(lang, `/products/${family.slug}`)}
                  className="group flex items-center justify-between gap-3 rounded-xl px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <FamilyMotif slug={family.slug} className="size-8" />
                    <span className="truncate text-sm font-medium text-green-900 transition-colors duration-500 group-hover:text-green-700">
                      {getLocalized(family.name, lang)}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold tabular-nums text-green-700">
                    {count}
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </InteractiveCard>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* 3. Industries — interactive 4x2 grid with sector icons, spotlight & tilt */}
      <Section tone="tint" bordered ariaLabelledBy="home-industries-heading">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="home-industries-heading"
                className="text-2xl font-semibold tracking-[-0.028em] text-green-900 sm:text-3xl"
              >
                {copy.home.industriesHeading}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-muted">
                {copy.home.industriesIntro}
              </p>
            </div>
            <Link
              to={localePath(lang, "/products?view=industry")}
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 transition-colors duration-300 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              {copy.home.viewAllIndustries}
              <ArrowRight
                className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-9">
          <HoverEffect
            items={industryItems}
            columns={4}
            exploreLabel={lang === "pl" ? "Zobacz" : "Explore"}
          />
        </Reveal>
      </Section>

      {/* 4. Interactive Workflow — How Supply & Documentation Works */}
      <Section tone="white" bordered ariaLabelledBy="home-workflow-heading">
        <Reveal>
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                {copy.nav.qualityDocuments}
              </p>
              <h2
                id="home-workflow-heading"
                className="mt-2 text-2xl font-semibold tracking-[-0.028em] text-green-900 sm:text-3xl"
              >
                {lang === "pl"
                  ? "Jak przebiega dobór i dokumentacja produktu"
                  : "From technical brief to verified documentation"}
              </h2>
            </div>
            <Link
              to={localePath(lang, "/company#quality-documents")}
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 transition-colors hover:text-green-800"
            >
              {copy.nav.qualityDocuments}
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <DocumentationFlow interactive />
        </Reveal>
      </Section>

      {/* 5. Manufacturing readiness band with interactive 3D Poland hub globe */}
      <Section tone="tint" bordered ariaLabelledBy="home-poland-heading">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                {latestMilestone ? copy.home.updateEyebrow : copy.home.polandEyebrow}
              </p>
              <h2
                id="home-poland-heading"
                className="mt-2 text-2xl font-semibold tracking-[-0.026em] text-green-900 sm:text-3xl"
              >
                {latestMilestone
                  ? getLocalized(latestMilestone.title, lang)
                  : copy.home.polandTeaserHeading}
              </h2>
              {latestMilestone?.date && (
                <p className="mt-1 text-xs font-medium tabular-nums text-brand-muted">
                  {latestMilestone.date}
                </p>
              )}
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-muted sm:text-base">
                {latestMilestone
                  ? getLocalized(latestMilestone.summary, lang)
                  : copy.home.polandTeaserBody}
              </p>
              <div className="mt-6">
                <Button
                  to={localePath(lang, "/company#manufacturing")}
                  variant="secondary"
                  size="md"
                  className="rounded-full px-6"
                >
                  {copy.home.polandTeaserCta}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Suspense
                fallback={
                  <div className="h-60 rounded-2xl border border-border bg-green-50/60" />
                }
              >
                <PolandHubVisual />
              </Suspense>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* 6. Direct enquiry split */}
      <Section tone="white" bordered ariaLabelledBy="home-contact-heading">
        <Reveal>
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                {copy.nav.contact}
              </p>
              <h2
                id="home-contact-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.028em] text-green-900 sm:text-3xl"
              >
                {copy.home.contactHeading}
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-brand-muted">
                {copy.home.contactSub}
              </p>

              <div className="mt-8 space-y-2 border-t border-border pt-6 text-sm">
                <p className="font-semibold text-green-900">{company.legal}</p>
                <p className="text-brand-muted">{getLocalized(company.address, lang)}</p>
                <div className="flex items-center gap-1.5 pt-1">
                  <a
                    href={`mailto:${company.email}`}
                    className="font-medium text-green-700 underline-offset-4 hover:underline"
                  >
                    {company.email}
                  </a>
                  <CopyButton
                    value={company.email}
                    label={lang === "pl" ? "Kopiuj email" : "Copy email"}
                    copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <a
                    href={company.phoneHref}
                    className="tabular-nums text-green-900 hover:text-green-700"
                  >
                    {company.phone}
                  </a>
                  <CopyButton
                    value={company.phone}
                    label={lang === "pl" ? "Kopiuj telefon" : "Copy phone"}
                    copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#D4E5DC] bg-white p-6 shadow-[0_1px_3px_rgba(18,51,43,0.04),0_14px_34px_-22px_rgba(15,107,79,0.16)] sm:p-8">
                <QuoteForm compact />
              </div>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
