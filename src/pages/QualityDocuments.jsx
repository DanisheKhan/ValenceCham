import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { documents } from "@/data/documents";
import { getCurrentDocuments } from "@/lib/catalog";
import { hasItems } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { SEO } from "@/components/seo/SEO";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { DocsList } from "@/components/products/DocsList";

export function QualityDocuments() {
  const lang = useLang();
  const copy = useTranslations();
  const currentDocs = getCurrentDocuments(documents);
  const hasDocs = hasItems(currentDocs);

  return (
    <>
      <SEO
        title={copy.qualityDocs.title}
        description={copy.qualityDocs.description}
      />

      <Section tone="white" spacing="hero">
        <nav aria-label={copy.nav.breadcrumbLabel} className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted">
            <li>
              <Link to={localePath(lang)} className="hover:text-green-700">
                {copy.nav.home}
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li>
              <Link
                to={localePath(lang, "/manufacturing")}
                className="hover:text-green-700"
              >
                {copy.nav.manufacturing}
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li aria-current="page" className="font-medium text-green-900">
              {copy.qualityDocs.heading}
            </li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-green-900 sm:text-4xl">
            {copy.qualityDocs.heading}
          </h1>

          <div className="mt-8 border-t border-border pt-8">
            <h2 className="text-xl font-semibold text-green-900">
              {copy.qualityDocs.qualityHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-brand-muted">
              {copy.qualityDocs.qualityBody}
            </p>
          </div>

          {hasDocs ? (
            <div className="mt-10">
              <DocsList
                documents={currentDocs}
                heading={copy.qualityDocs.listHeading}
              />
            </div>
          ) : (
            <div className="mt-8">
              <Button
                to={localePath(lang, "/contact?docs=1")}
                variant="primary"
                size="lg"
              >
                {copy.qualityDocs.requestDocsCta}
              </Button>
            </div>
          )}

          <div className="mt-10 border-t border-border pt-6">
            <Link
              to={localePath(lang, "/manufacturing")}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-green-700 transition-colors hover:text-green-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {copy.qualityDocs.backToManufacturing}
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
