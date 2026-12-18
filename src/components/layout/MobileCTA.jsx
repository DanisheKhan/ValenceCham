import { useLocation } from "react-router-dom";
import { localePath, useLang, useTranslations } from "@/i18n";
import { Button } from "@/components/ui/Button";

export function MobileCTA() {
  const lang = useLang();
  const copy = useTranslations();
  const { pathname } = useLocation();

  const contactPath = localePath(lang, "/contact");
  const isContactPage =
    pathname === contactPath || pathname.startsWith(`${contactPath}/`);

  if (isContactPage) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm md:hidden">
      <Button to={contactPath} variant="primary" size="md" className="w-full">
        {copy.nav.requestQuote}
      </Button>
    </div>
  );
}
