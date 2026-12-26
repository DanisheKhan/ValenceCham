import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { DEFAULT_LANG, isValidLang } from "@/i18n";
import { FLUENT_EASE, MOTION_DURATION } from "@/lib/motion";
import { Layout } from "@/components/layout/Layout";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Home } from "@/pages/Home";

const Company = lazy(() =>
  import("@/pages/Company").then((m) => ({ default: m.Company })),
);
const Products = lazy(() =>
  import("@/pages/Products").then((m) => ({ default: m.Products })),
);
const ProductFamily = lazy(() =>
  import("@/pages/ProductFamily").then((m) => ({ default: m.ProductFamily })),
);
const ProductDetail = lazy(() =>
  import("@/pages/ProductDetail").then((m) => ({ default: m.ProductDetail })),
);
const IndustryDetail = lazy(() =>
  import("@/pages/IndustryDetail").then((m) => ({ default: m.IndustryDetail })),
);
const Contact = lazy(() =>
  import("@/pages/Contact").then((m) => ({ default: m.Contact })),
);
const Privacy = lazy(() =>
  import("@/pages/Privacy").then((m) => ({ default: m.Privacy })),
);
const NotFound = lazy(() =>
  import("@/pages/NotFound").then((m) => ({ default: m.NotFound })),
);

function RouteFallback() {
  return (
    <div aria-hidden="true" className="relative min-h-[calc(100svh-4rem)] bg-white">
      <div className="h-[2px] w-full overflow-hidden bg-green-50">
        <div className="vc-route-loader h-full w-2/5 bg-gradient-to-r from-transparent via-green-700 to-mint" />
      </div>
      <div className="flex min-h-[50svh] items-center justify-center">
        <img
          src="/logo-mark.png"
          alt=""
          width={449}
          height={411}
          aria-hidden="true"
          className="h-9 w-auto animate-pulse opacity-55 object-contain"
        />
      </div>
    </div>
  );
}

function IndustriesRedirect() {
  const { lang } = useParams();
  const safeLang = isValidLang(lang) ? lang : DEFAULT_LANG;
  return <Navigate to={`/${safeLang}/products?view=industry`} replace />;
}

function SectionRedirect({ hash }) {
  const { lang } = useParams();
  const safeLang = isValidLang(lang) ? lang : DEFAULT_LANG;
  return <Navigate to={`/${safeLang}/company#${hash}`} replace />;
}

function LangBoundary() {
  const { lang } = useParams();
  if (!isValidLang(lang)) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-green-900">
        <Header />
        <main className="min-h-[calc(100svh-4rem)] flex-1">
          <Suspense fallback={<RouteFallback />}>
            <NotFound />
          </Suspense>
        </main>
        <Footer />
      </div>
    );
  }
  return <Layout />;
}

export default function App() {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: MOTION_DURATION.base, ease: FLUENT_EASE }}
    >
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Navigate to={`/${DEFAULT_LANG}`} replace />} />
          <Route path="/:lang" element={<LangBoundary />}>
            <Route index element={<Home />} />
            <Route path="company" element={<Company />} />
            <Route path="products" element={<Products />} />
            <Route path="products/:familySlug" element={<ProductFamily />} />
            <Route
              path="products/:familySlug/:productSlug"
              element={<ProductDetail />}
            />
            <Route path="industries" element={<IndustriesRedirect />} />
            <Route path="industries/:industrySlug" element={<IndustryDetail />} />
            {/* Consolidated into /company so thin stub pages never duplicate copy */}
            <Route
              path="manufacturing"
              element={<SectionRedirect hash="manufacturing" />}
            />
            <Route
              path="manufacturing/quality-documents"
              element={<SectionRedirect hash="quality-documents" />}
            />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="*" element={<Navigate to={`/${DEFAULT_LANG}`} replace />} />
        </Routes>
      </Suspense>
    </MotionConfig>
  );
}
