import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";

export function NotFound() {
  const lang = useLang();
  const copy = useTranslations();

  return (
    <>
      <SEO title={copy.notFound.title} description={copy.notFound.body} />

      <Section tone="white" spacing="hero">
        <div className="max-w-xl py-8">
          <p className="text-sm font-semibold tabular-nums text-green-700">404</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
            {copy.notFound.heading}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-brand-muted">
            {copy.notFound.body}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button to={localePath(lang)} variant="primary" className="w-full sm:w-auto">
              {copy.notFound.homeCta}
            </Button>
            <Button to={localePath(lang, "/products")} variant="secondary" className="w-full sm:w-auto">
              {copy.notFound.productsCta}
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
