import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import { industries } from "@/data/industries";
import {
  getFeaturedFamilies,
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
import { DottedGlowBackground } from "@/components/ui/dotted-glow-background";
import { PointerHighlight } from "@/components/ui/pointer-highlight";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { FamilyCard } from "@/components/products/FamilyCard";
import { QuoteForm } from "@/components/forms/QuoteForm";

function splitHeadingForHighlight(heading) {
  const words = heading.trim().split(" ");
  if (words.length < 3) return { prefix: "", highlight: heading };
  const highlight = words.slice(-2).join(" ");
  const prefix = words.slice(0, -2).join(" ");
  return { prefix, highlight };
}

export function Home() {
  const lang = useLang();
  const copy = useTranslations();

  const featuredFamilies = getFeaturedFamilies();
  const publishedMilestones = getPublishedMilestones();
  const latestMilestone = publishedMilestones[0] ?? null;

  const { prefix, highlight } = splitHeadingForHighlight(copy.home.heroHeading);

  const industryItems = industries.map((industry) => {
    const count = getProductsByIndustry(industry.slug).length;
    return {
      to: localePath(lang, `/industries/${industry.slug}`),
      title: getLocalized(industry.name, lang),
      description: getLocalized(industry.prompt, lang),
      meta: copy.products.itemCount(count),
    };
  });

  return (
    <>
      <SEO title={copy.home.title} description={copy.home.description} />

      {/* 1. Hero — minimal split layout with Aceternity DottedGlowBackground, PointerHighlight & TextGenerateEffect */}
      <section className="relative overflow-hidden border-b border-border bg-white">
        <div className="vc-grid-mask pointer-events-none absolute inset-0">
          <DottedGlowBackground
            gap={30}
            radius={1.4}
            color="rgba(15, 107, 79, 0.14)"
            glowColor="rgba(115, 228, 191, 0.8)"
            opacity={0.9}
          />
        </div>

        <div className="relative mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-5 py-14 sm:px-6 md:py-22 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-28">
          <div className="lg:col-span-7">
            <Reveal y={8}>
              <p className="text-xs font-semibold tracking-[0.14em] text-green-700 uppercase">
                {copy.eyebrow}
              </p>
            </Reveal>

            <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-[1.12] tracking-[-0.03em] text-green-900 sm:text-5xl">
              {prefix}{" "}
              <PointerHighlight containerClassName="mt-1">
                <span>{highlight}</span>
              </PointerHighlight>
            </h1>

            <TextGenerateEffect
              words={copy.home.heroSub}
              className="mt-5 max-w-xl text-base leading-relaxed text-brand-muted sm:text-[1.0625rem]"
            />

            <Reveal delay={0.18} y={10}>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Button
                  to={localePath(lang, "/products")}
                  variant="primary"
                  size="lg"
                >
                  {copy.home.heroPrimaryCta}
                </Button>
                <Link
                  to={localePath(lang, "/contact")}
                  className="inline-flex items-center gap-1 text-[0.9375rem] font-semibold text-green-700 transition-colors hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700"
                >
                  {copy.home.heroSecondaryCta}
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.1} y={12}>
              <MoleculeVisual />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. Three featured product families (Aceternity GlowingEffect cards) */}
      <Section tone="tint" ariaLabelledBy="featured-families-heading">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="featured-families-heading"
                className="text-2xl font-semibold tracking-[-0.02em] text-green-900 sm:text-3xl"
              >
                {copy.home.featuredHeading}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
                {copy.home.featuredIntro}
              </p>
            </div>
            <Link
              to={localePath(lang, "/products")}
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 transition-colors hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              {copy.home.viewAllProducts}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {featuredFamilies.map((family, idx) => (
            <Reveal key={family.slug} delay={idx * 0.06} className="h-full">
              <FamilyCard family={family} />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 3. Industries index (Aceternity HoverEffect) */}
      <Section tone="white" bordered ariaLabelledBy="home-industries-heading">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="home-industries-heading"
                className="text-2xl font-semibold tracking-[-0.02em] text-green-900 sm:text-3xl"
              >
                {copy.home.industriesHeading}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
                {copy.home.industriesIntro}
              </p>
            </div>
            <Link
              to={localePath(lang, "/industries")}
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 transition-colors hover:text-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              {copy.home.viewAllIndustries}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 -mx-1">
          <HoverEffect items={industryItems} columns={4} />
        </div>
      </Section>

      {/* 4. Production update (latest milestone OR Poland teaser) */}
      <Section tone="tint" bordered spacing="tight" ariaLabelledBy="home-poland-heading">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="text-xs font-semibold tracking-[0.12em] text-green-700 uppercase">
                {latestMilestone ? copy.home.updateEyebrow : copy.home.polandEyebrow}
              </p>
              <h2
                id="home-poland-heading"
                className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-green-900"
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
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
                {latestMilestone
                  ? getLocalized(latestMilestone.summary, lang)
                  : copy.home.polandTeaserBody}
              </p>
            </div>
            <div className="md:col-span-4 md:flex md:justify-end">
              <Button
                to={localePath(lang, "/manufacturing")}
                variant="secondary"
                size="md"
              >
                {copy.home.polandTeaserCta}
              </Button>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* 5. Compact QuoteForm framed with subtle Aceternity GlowingEffect */}
      <Section tone="white" bordered ariaLabelledBy="home-contact-heading">
        <Reveal>
          <div className="mx-auto max-w-2xl">
            <h2
              id="home-contact-heading"
              className="text-2xl font-semibold tracking-[-0.02em] text-green-900 sm:text-3xl"
            >
              {copy.home.contactHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-muted sm:text-base">
              {copy.home.contactSub}
            </p>
            <div className="relative mt-8 rounded-2xl">
              <GlowingEffect spread={42} proximity={72} borderWidth={1.5} />
              <div className="relative z-10 rounded-2xl border border-border bg-green-50/55 p-6 sm:p-8">
                <QuoteForm compact />
              </div>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
