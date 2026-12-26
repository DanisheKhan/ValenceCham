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

export function Home() {
  const lang = useLang();
  const copy = useTranslations();
  const heroRef = useRef(null);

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

      {/* 1. Studio Hero with interactive 3D chemistry stage & real catalog counters */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden border-b border-border bg-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_46%,rgba(217,245,232,0.58),rgba(241,251,246,0.22)_34%,transparent_64%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 items-center gap-4 px-4 py-8 sm:gap-6 sm:px-6 sm:py-10 md:py-12 lg:grid-cols-12 lg:gap-8 lg:px-8">
          <div className="lg:col-span-6">
            <Reveal y={10}>
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-white/90 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.12em] text-green-700 uppercase sm:px-3.5 sm:text-[0.7rem] sm:tracking-[0.14em]">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-mint ring-2 ring-green-700/20"
                />
                <span className="truncate">{copy.eyebrow}</span>
              </div>
            </Reveal>

            <Reveal delay={0.08} y={14}>
              <h1 className="mt-5 text-[clamp(2rem,4.8vw,4.15rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-balance text-green-900 sm:mt-6 sm:leading-[1.04] sm:tracking-[-0.036em]">
                {copy.home.heroHeading}
              </h1>
            </Reveal>

            <Reveal delay={0.16} y={12}>
              <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-brand-muted sm:mt-5 sm:text-base">
                {copy.home.heroSub}
              </p>
            </Reveal>

            <Reveal delay={0.22} y={10}>
              <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-3">
                <Button
                  to={localePath(lang, "/products")}
                  variant="primary"
                  size="lg"
                  className="w-full rounded-full px-7 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 sm:w-auto"
                >
                  {copy.home.heroPrimaryCta}
                </Button>
                <Link
                  to={localePath(lang, "/contact")}
                  className="group inline-flex min-h-11 items-center justify-center gap-1 text-[0.9375rem] font-semibold text-green-700 transition-colors duration-300 hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700 sm:min-h-0 sm:justify-start"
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
              <dl className="mt-8 grid max-w-md grid-cols-3 gap-3 border-t border-border/80 pt-5 sm:mt-10 sm:gap-5 sm:pt-6">
                {stats.map((stat) => (
                  <div key={stat.label} className="min-w-0">
                    <dt className="text-[0.65rem] font-medium leading-snug text-brand-muted sm:text-[0.7rem]">
                      {stat.label}
                    </dt>
                    <dd className="mt-1 text-xl font-semibold tracking-[-0.03em] text-green-900 sm:text-2xl">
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
                <div className="flex h-[260px] items-center justify-center sm:h-[380px] lg:h-[500px]">
                  <MoleculeVisual compact className="h-32 w-48 opacity-70 sm:h-36 sm:w-52" />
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

        {/* Mobile: smooth infinite-scrolling featured family cards */}
        <Reveal delay={0.06} className="mt-7 md:hidden">
          <MobileCardMarquee
            items={featuredFamilies.map((f) => ({ ...f, key: f.slug }))}
            durationSeconds={28}
            cardClassName="w-[272px]"
            renderItem={(family, _idx, isDup) => {
              const familyProducts = getProductsByFamily(family.slug);
              const previewItems = familyProducts.slice(0, 3);
              return (
                <InteractiveCard
                  as={Link}
                  to={localePath(lang, `/products/${family.slug}`)}
                  tabIndex={isDup ? -1 : undefined}
                  className="group flex h-full flex-col justify-between rounded-2xl p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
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
                    <h3 className="mt-4 text-lg font-semibold leading-snug tracking-[-0.02em] text-green-900 transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-green-700">
                      {getLocalized(family.name, lang)}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {previewItems.map((prod) => (
                        <span
                          key={prod.slug}
                          className="rounded-md bg-green-50 px-2 py-0.5 text-[0.6875rem] font-medium text-brand-muted"
                        >
                          {getLocalized(prod.name, lang)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-border/75 pt-3.5 text-xs font-medium">
                    <span className="tabular-nums text-brand-muted">
                      {copy.products.itemCount(familyProducts.length)}
                    </span>
                    <span className="text-green-700">{copy.products.viewFamily}</span>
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
                    <FamilyMotif slug={family.slug} className="size-8 shrink-0" />
                    <span className="text-sm font-medium leading-snug text-green-900 transition-colors duration-500 group-hover:text-green-700">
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
          <div className="relative overflow-hidden rounded-2xl bg-green-900 px-5 py-9 text-white shadow-[0_24px_56px_-28px_rgba(18,51,43,0.45)] sm:rounded-3xl sm:px-12 sm:py-14">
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

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-green-100/80 lg:justify-end">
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
