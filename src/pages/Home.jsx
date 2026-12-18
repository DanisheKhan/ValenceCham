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
} from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { MoleculeVisual } from "@/components/ui/MoleculeVisual";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { QuoteForm } from "@/components/forms/QuoteForm";

// Lazy-load Three.js + GSAP ScrollTrigger so initial HTML/CSS paints instantly
const MoleculeScene3D = lazy(() =>
  import("@/components/three/MoleculeScene3D").then((m) => ({
    default: m.MoleculeScene3D,
  })),
);

export function Home() {
  const lang = useLang();
  const copy = useTranslations();
  const heroRef = useRef(null);

  const featuredFamilies = getFeaturedFamilies();
  const additionalFamilies = families.filter((f) => !f.featured);
  const latestMilestone = getPublishedMilestones()[0] ?? null;

  const marqueeItems = industries.map((industry) => ({
    to: localePath(lang, `/industries/${industry.slug}`),
    label: getLocalized(industry.name, lang),
    count: getProductsByIndustry(industry.slug).length,
  }));

  // Minimal scannable cards — title + real product count only (zero paragraph walls)
  const industryItems = industries.map((industry) => {
    const count = getProductsByIndustry(industry.slug).length;
    return {
      to: localePath(lang, `/industries/${industry.slug}`),
      title: getLocalized(industry.name, lang),
      meta: copy.products.itemCount(count),
    };
  });

  return (
    <>
      <SEO title={copy.home.title} description={copy.home.description} />

      {/* 1. Minimal 100vw x 100svh Studio Hero with real scroll-reactive 3D Adamantane molecule */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden border-b border-border bg-white"
      >
        {/* Whisper-soft studio backlight glow behind the 3D molecule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(217,245,232,0.58),rgba(241,251,246,0.22)_34%,transparent_64%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 items-center gap-6 px-5 py-10 sm:px-6 md:py-12 lg:grid-cols-12 lg:gap-8 lg:px-8">
          {/* Quiet, commanding left editorial column */}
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
              <h1 className="mt-6 text-[clamp(2.45rem,4.9vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.036em] text-green-900">
                {copy.home.heroHeading}
              </h1>
            </Reveal>

            <Reveal delay={0.16} y={12}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-brand-muted">
                {copy.home.heroSub}
              </p>
            </Reveal>

            <Reveal delay={0.24} y={10}>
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
          </div>

          {/* Right studio stage: downloaded NIH PubChem 3D adamantane molecule */}
          <div className="lg:col-span-6">
            <Suspense
              fallback={
                <div className="flex h-[320px] items-center justify-center sm:h-[400px] lg:h-[520px]">
                  <MoleculeVisual compact className="h-36 w-52 opacity-70" />
                </div>
              }
            >
              <MoleculeScene3D triggerRef={heroRef} />
            </Suspense>
          </div>
        </div>

        {/* Bottom hero anchor: minimal slow industry marquee */}
        <div className="relative z-10 w-full shrink-0 border-t border-border/75 bg-white/80 backdrop-blur-[2px]">
          <InfiniteMovingCards items={marqueeItems} durationSeconds={92} />
        </div>
      </section>

      {/* 2. Featured product families — clean, minimal, drastically less text */}
      <Section tone="white" ariaLabelledBy="featured-families-heading">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="featured-families-heading"
              className="text-2xl font-semibold tracking-[-0.028em] text-green-900 sm:text-3xl"
            >
              {copy.home.featuredHeading}
            </h2>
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
            const count = getProductsByFamily(family.slug).length;
            return (
              <Reveal key={family.slug} delay={idx * 0.08} className="h-full">
                <Link
                  to={localePath(lang, `/products/${family.slug}`)}
                  className="vc-card-interactive group flex h-full min-h-[210px] flex-col justify-between rounded-2xl p-7 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-[0.7rem] font-semibold tracking-[0.12em] text-green-700 uppercase tabular-nums">
                      0{idx + 1}
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-green-50/70 text-green-700 transition-[background-color,border-color,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
                    >
                      <ArrowUpRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]" />
                    </span>
                  </div>

                  <div className="mt-8">
                    <h3 className="text-xl font-semibold leading-snug tracking-[-0.02em] text-green-900 transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-green-700">
                      {getLocalized(family.name, lang)}
                    </h3>
                    <p className="mt-3 text-xs font-medium tabular-nums text-brand-muted">
                      {copy.products.itemCount(count)}
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        {/* Remaining 3 portfolios — compact hairline row */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {additionalFamilies.map((family, idx) => {
            const count = getProductsByFamily(family.slug).length;
            return (
              <Reveal key={family.slug} delay={idx * 0.06}>
                <Link
                  to={localePath(lang, `/products/${family.slug}`)}
                  className="vc-card-interactive group flex items-center justify-between gap-3 rounded-xl px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                  <span className="truncate text-sm font-medium text-green-900 transition-colors duration-500 group-hover:text-green-700">
                    {getLocalized(family.name, lang)}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold tabular-nums text-green-700">
                    {count}
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* 3. Industries — concise scannable 4x2 grid (no wall of text) */}
      <Section tone="tint" bordered ariaLabelledBy="home-industries-heading">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2
              id="home-industries-heading"
              className="text-2xl font-semibold tracking-[-0.028em] text-green-900 sm:text-3xl"
            >
              {copy.home.industriesHeading}
            </h2>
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
          <HoverEffect items={industryItems} columns={4} />
        </Reveal>
      </Section>

      {/* 4. Manufacturing readiness band — exact required heading */}
      <Section tone="white" bordered spacing="tight" ariaLabelledBy="home-poland-heading">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
                {latestMilestone ? copy.home.updateEyebrow : copy.home.polandEyebrow}
              </p>
              <h2
                id="home-poland-heading"
                className="mt-2 text-2xl font-semibold tracking-[-0.024em] text-green-900"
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
              <p className="mt-2.5 text-sm leading-relaxed text-brand-muted">
                {latestMilestone
                  ? getLocalized(latestMilestone.summary, lang)
                  : copy.home.polandTeaserBody}
              </p>
            </div>
            <Button
              to={localePath(lang, "/company#manufacturing")}
              variant="secondary"
              size="md"
              className="w-fit shrink-0 rounded-full px-6"
            >
              {copy.home.polandTeaserCta}
            </Button>
          </div>
        </Reveal>
      </Section>

      {/* 5. Direct enquiry split */}
      <Section tone="tint" bordered ariaLabelledBy="home-contact-heading">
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

              <div className="mt-8 space-y-1.5 border-t border-border pt-6 text-sm">
                <p className="font-semibold text-green-900">{company.legal}</p>
                <p className="text-brand-muted">{getLocalized(company.address, lang)}</p>
                <p className="pt-1">
                  <a
                    href={`mailto:${company.email}`}
                    className="font-medium text-green-700 underline-offset-4 hover:underline"
                  >
                    {company.email}
                  </a>
                </p>
                <p>
                  <a
                    href={company.phoneHref}
                    className="tabular-nums text-green-900 hover:text-green-700"
                  >
                    {company.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-border bg-white p-6 sm:p-8">
                <QuoteForm compact />
              </div>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
