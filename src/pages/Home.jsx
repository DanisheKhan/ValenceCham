import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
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
import { HeroLoader } from "@/components/ui/HeroLoader";
import { CountUp } from "@/components/ui/CountUp";
import { CopyButton } from "@/components/ui/CopyButton";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { FamilyMotif } from "@/components/ui/FamilyMotif";
import { MoleculeVisual } from "@/components/ui/MoleculeVisual";
import { MobileCardMarquee } from "@/components/ui/MobileCardMarquee";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { PolandHubBand } from "@/components/visuals/PolandHubBand";
import { SupplyStandardsBand } from "@/components/visuals/SupplyStandardsBand";

// Lazy-load Three.js + GSAP ScrollTrigger so initial HTML/CSS paints instantly
const MoleculeScene3D = lazy(() =>
  import("@/components/three/MoleculeScene3D").then((m) => ({
    default: m.MoleculeScene3D,
  })),
);

// Show the calm 3D-ready veil only on initial page load/reload, never on in-app back navigation
let hasCompletedInitialLoad = false;

export function Home() {
  const lang = useLang();
  const copy = useTranslations();
  const heroRef = useRef(null);
  const mountedAtRef = useRef(0);
  const [showLoader, setShowLoader] = useState(() => !hasCompletedInitialLoad);

  const dismissLoader = useCallback(() => {
    if (hasCompletedInitialLoad) return;
    const elapsed = mountedAtRef.current ? performance.now() - mountedAtRef.current : 400;
    const minWait = Math.max(0, 380 - elapsed);
    window.setTimeout(() => {
      hasCompletedInitialLoad = true;
      setShowLoader(false);
    }, minWait);
  }, []);

  // Safety timeout so slow networks or blocked WebGL can never trap the user on the loader
  useEffect(() => {
    if (!showLoader) return undefined;
    mountedAtRef.current = performance.now();
    const safety = window.setTimeout(() => {
      hasCompletedInitialLoad = true;
      setShowLoader(false);
    }, 3600);
    return () => window.clearTimeout(safety);
  }, [showLoader]);

  const featuredFamilies = getFeaturedFamilies();
  const additionalFamilies = families.filter((f) => !f.featured);
  const publishedProducts = getPublishedProducts();
  const totalProducts = publishedProducts.length;
  const latestMilestone = getPublishedMilestones()[0] ?? null;

  // Scroll real individual chemical categories (distinct from the Industries grid below)
  const marqueeItems = publishedProducts
    .filter((_, idx) => idx % 2 === 0)
    .slice(0, 12)
    .map((product) => ({
      to: localePath(lang, `/products/${product.family}/${product.slug}`),
      label: getLocalized(product.name, lang),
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
      <HeroLoader visible={showLoader} />

      {/* 1. Studio Hero with interactive 3D chemistry stage & real catalog counters */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden border-b border-border bg-white"
      >
        {/* Seamless soft ambient light wash (no harsh edges or circles) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_42%_at_50%_18%,rgba(217,245,232,0.52),rgba(241,251,246,0.2)_52%,transparent_80%)] lg:bg-[radial-gradient(circle_at_72%_46%,rgba(217,245,232,0.58),rgba(241,251,246,0.22)_34%,transparent_64%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 content-center items-center gap-3 px-4 pt-2 pb-3 sm:gap-6 sm:px-6 sm:py-9 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-12">
          <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-left">
            <Reveal y={8}>
              <p className="inline-flex items-center gap-2.5 text-[0.65rem] font-semibold tracking-[0.16em] text-green-700 uppercase lg:rounded-full lg:border lg:border-border lg:bg-white/90 lg:px-3.5 lg:py-1 lg:text-[0.7rem] lg:tracking-[0.14em]">
                <span aria-hidden="true" className="h-px w-5 bg-green-700/35 lg:hidden" />
                <span
                  aria-hidden="true"
                  className="hidden size-1.5 shrink-0 rounded-full bg-mint ring-2 ring-green-700/20 lg:inline-block"
                />
                <span className="truncate">{copy.eyebrow}</span>
                <span aria-hidden="true" className="h-px w-5 bg-green-700/35 lg:hidden" />
              </p>
            </Reveal>

            <Reveal delay={0.06} y={12}>
              <h1 className="mt-2.5 max-w-[17ch] text-[clamp(1.68rem,7.2vw,2.15rem)] font-semibold leading-[1.08] tracking-[-0.032em] text-balance text-green-900 sm:mt-4 sm:text-[clamp(2.25rem,4.8vw,3.5rem)] lg:mt-6 lg:max-w-none lg:text-[clamp(2rem,4.8vw,4.15rem)] lg:leading-[1.04] lg:tracking-[-0.036em]">
                {copy.home.heroHeading}
              </h1>
            </Reveal>

            <Reveal delay={0.12} y={10}>
              <p className="mx-auto mt-2 max-w-[38ch] text-[0.84rem] leading-[1.48] text-brand-muted sm:mt-4 sm:max-w-md sm:text-[0.95rem] lg:mx-0 lg:mt-5 lg:text-base lg:leading-relaxed">
                {copy.home.heroSub}
              </p>
            </Reveal>

            <Reveal delay={0.18} y={8} className="w-full max-w-[340px] sm:max-w-none">
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-5 lg:mt-8 lg:justify-start">
                <Button
                  to={localePath(lang, "/products")}
                  variant="primary"
                  size="lg"
                  className="h-10.5 min-w-0 rounded-full px-3 text-[0.8125rem] font-semibold whitespace-nowrap shadow-[0_8px_20px_-12px_rgba(15,107,79,0.48)] transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] hover:-translate-y-0.5 active:scale-[0.98] sm:h-12 sm:px-7 sm:text-[0.9375rem]"
                >
                  {copy.home.heroPrimaryCta}
                </Button>
                <Link
                  to={localePath(lang, "/contact")}
                  className="group inline-flex h-10.5 min-w-0 items-center justify-center gap-0.5 rounded-full border border-border bg-white px-2.5 text-[0.8125rem] font-semibold whitespace-nowrap text-green-900 transition-[border-color,background-color,color,transform] duration-200 hover:border-green-700/40 hover:bg-green-50 hover:text-green-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:h-12 sm:px-6 sm:text-[0.9375rem] lg:h-auto lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:text-green-700 lg:hover:bg-transparent lg:hover:text-green-800"
                >
                  <span>{copy.home.heroSecondaryCta}</span>
                  <ChevronRight
                    className="size-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-0.5 sm:size-4"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </Reveal>

            {/* Classic editorial KPI ledger row — single clean rule meets the chip rail */}
            <Reveal delay={0.24} y={8} className="w-full max-w-[360px] sm:max-w-md lg:mx-0">
              <dl className="mt-4 grid grid-cols-3 divide-x divide-border/75 border-t border-border/80 pt-3.5 pb-0.5 sm:mt-8 sm:pt-4 lg:mt-10 lg:gap-5 lg:divide-x-0 lg:pt-6 lg:pb-0">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex min-w-0 flex-col-reverse items-center justify-end px-2 lg:items-start lg:px-0"
                  >
                    <dt className="mt-0.5 text-[0.65rem] font-medium leading-tight tracking-[0.01em] text-brand-muted sm:text-[0.7rem] lg:mt-1">
                      {stat.label}
                    </dt>
                    <dd className="tabular-nums text-[1.25rem] leading-none font-semibold tracking-[-0.03em] text-green-900 sm:text-2xl">
                      <CountUp to={stat.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <Suspense
              fallback={
                <div className="flex h-[clamp(176px,27svh,248px)] items-center justify-center sm:h-[310px] lg:h-[500px]">
                  <MoleculeVisual compact className="h-28 w-44 opacity-70 sm:h-36 sm:w-52" />
                </div>
              }
            >
              <MoleculeScene3D triggerRef={heroRef} onReady={dismissLoader} />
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
                className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>

        {/* Mobile: interactive touch-first liquid card carousel */}
        <Reveal delay={0.06} className="mt-5 sm:mt-7 md:hidden">
          <MobileCardMarquee
            items={featuredFamilies.map((f) => ({ ...f, key: f.slug }))}
            autoAdvanceMs={4800}
            cardClassName="w-[82vw] max-w-[324px]"
            ariaLabel={copy.home.featuredHeading}
            renderItem={(family, _idx, isDup) => {
              const familyProducts = getProductsByFamily(family.slug);
              const previewItems = familyProducts.slice(0, 3);
              return (
                <InteractiveCard
                  as={Link}
                  to={localePath(lang, `/products/${family.slug}`)}
                  tabIndex={isDup ? -1 : undefined}
                  className="group flex h-full flex-col justify-between rounded-2xl p-5 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <FamilyMotif slug={family.slug} className="size-10" />
                      <span
                        aria-hidden="true"
                        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-green-50/80 text-green-700 transition-[background-color,border-color,color] duration-300 group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
                      >
                        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]" />
                      </span>
                    </div>
                    <h3 className="mt-4 text-[1.0625rem] font-semibold leading-snug tracking-[-0.02em] text-balance text-green-900 transition-colors duration-300 group-hover:text-green-700">
                      {getLocalized(family.name, lang)}
                    </h3>
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {previewItems.map((prod) => (
                        <span
                          key={prod.slug}
                          className="inline-flex max-w-full items-center break-words rounded-lg bg-green-50 px-2.5 py-1 text-[0.75rem] leading-snug font-medium text-brand-muted ring-1 ring-inset ring-border/60"
                        >
                          {getLocalized(prod.name, lang)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/80 pt-3.5 text-[0.8125rem] font-medium">
                    <span className="tabular-nums text-brand-muted">
                      {copy.products.itemCount(familyProducts.length)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-green-700">
                      {copy.products.viewFamily}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </InteractiveCard>
              );
            }}
          />
        </Reveal>

        {/* Desktop: 3-column featured grid */}
        <div className="mt-10 hidden gap-5 md:grid md:grid-cols-3">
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
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-green-50/70 text-green-700 transition-[background-color,border-color,color] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:border-green-700 group-hover:bg-green-700 group-hover:text-white"
                      >
                        <ArrowUpRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]" />
                      </span>
                    </div>

                    <h3 className="mt-6 text-xl font-semibold leading-snug tracking-[-0.02em] text-green-900 transition-colors duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:text-green-700">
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
        <div className="mt-5 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
          {additionalFamilies.map((family, idx) => {
            const count = getProductsByFamily(family.slug).length;
            return (
              <Reveal key={family.slug} delay={idx * 0.06}>
                <InteractiveCard
                  as={Link}
                  to={localePath(lang, `/products/${family.slug}`)}
                  className="group flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 active:scale-[0.985] sm:px-5 sm:py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <FamilyMotif slug={family.slug} className="size-8 shrink-0" />
                    <span className="text-sm font-medium leading-snug text-green-900 transition-colors duration-500 group-hover:text-green-700">
                      {getLocalized(family.name, lang)}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold tabular-nums text-green-700">
                    {count}
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
                className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-5 sm:mt-9">
          <HoverEffect
            items={industryItems}
            columns={4}
            exploreLabel={lang === "pl" ? "Zobacz" : "Explore"}
          />
        </Reveal>
      </Section>

      {/* 4. Full-section Poland Hub showcase with oversized interactive Europe & Poland globe (exclusive to Home) */}
      <PolandHubBand
        id="poland-hub"
        headingId="home-poland-heading"
        eyebrow={latestMilestone ? copy.home.updateEyebrow : copy.home.polandEyebrow}
        heading={
          latestMilestone
            ? getLocalized(latestMilestone.title, lang)
            : copy.home.polandTeaserHeading
        }
        date={latestMilestone?.date}
        body={
          latestMilestone
            ? getLocalized(latestMilestone.summary, lang)
            : copy.home.polandTeaserBody
        }
        cta={
          <Button
            to={localePath(lang, "/company#manufacturing")}
            variant="secondary"
            size="md"
            className="rounded-full px-6"
          >
            {copy.home.polandTeaserCta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        }
      />

      {/* 5. Technical standards & buyer commitments (distinct from Company's 4-step workflow) */}
      <SupplyStandardsBand />

      {/* 6. Signature dark-emerald contact CTA band (keeps full QuoteForm exclusive to /contact) */}
      <Section tone="tint" bordered ariaLabelledBy="home-contact-heading">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl bg-green-900 px-5 py-8 text-white shadow-[0_24px_56px_-28px_rgba(18,51,43,0.45)] sm:rounded-3xl sm:px-12 sm:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-mint/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-12 size-64 rounded-full bg-green-700/35 blur-3xl"
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="inline-flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.14em] text-mint uppercase">
                  <span className="size-1.5 rounded-full bg-mint" aria-hidden="true" />
                  {copy.nav.contact}
                </p>
                <h2
                  id="home-contact-heading"
                  className="mt-3 text-2xl font-semibold tracking-[-0.028em] text-white sm:text-4xl"
                >
                  {copy.home.contactHeading}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-green-100/85 sm:text-base">
                  {copy.home.contactSub}
                </p>
              </div>

              <div className="flex flex-col items-stretch gap-4 lg:col-span-5 lg:items-end">
                <Button
                  to={localePath(lang, "/contact")}
                  variant="secondary"
                  size="lg"
                  className="vc-cta-sheen w-full rounded-full border-white/20 bg-white px-7 text-green-900 hover:bg-green-50 sm:w-auto"
                >
                  {copy.home.heroSecondaryCta}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>

                <div className="flex flex-col items-start gap-2 border-t border-white/12 pt-4 text-xs text-green-100/80 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:border-t-0 sm:pt-0 lg:justify-end">
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <a
                      href={`mailto:${company.email}`}
                      className="break-all font-medium text-white underline-offset-4 hover:underline"
                    >
                      {company.email}
                    </a>
                    <CopyButton
                      value={company.email}
                      label={lang === "pl" ? "Kopiuj email" : "Copy email"}
                      copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                      className="size-7 text-green-100/80 hover:bg-white/10 hover:text-white sm:size-6"
                    />
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <a
                      href={company.phoneHref}
                      className="tabular-nums font-medium text-white hover:underline"
                    >
                      {company.phone}
                    </a>
                    <CopyButton
                      value={company.phone}
                      label={lang === "pl" ? "Kopiuj telefon" : "Copy phone"}
                      copiedLabel={lang === "pl" ? "Skopiowano" : "Copied"}
                      className="size-7 text-green-100/80 hover:bg-white/10 hover:text-white sm:size-6"
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
