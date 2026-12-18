import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { DEFAULT_LANG, isValidLang } from "@/i18n";
import { Layout } from "@/components/layout/Layout";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Home } from "@/pages/Home";
import { Company } from "@/pages/Company";
import { Products } from "@/pages/Products";
import { ProductFamily } from "@/pages/ProductFamily";
import { ProductDetail } from "@/pages/ProductDetail";
import { Industries } from "@/pages/Industries";
import { IndustryDetail } from "@/pages/IndustryDetail";
import { Manufacturing } from "@/pages/Manufacturing";
import { QualityDocuments } from "@/pages/QualityDocuments";
import { Contact } from "@/pages/Contact";
import { Privacy } from "@/pages/Privacy";
import { NotFound } from "@/pages/NotFound";

function LangBoundary() {
  const { lang } = useParams();
  if (!isValidLang(lang)) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-green-900">
        <Header />
        <main className="flex-1">
          <NotFound />
        </main>
        <Footer />
      </div>
    );
  }
  return <Layout />;
}

export default function App() {
  return (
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
        <Route path="industries" element={<Industries />} />
        <Route path="industries/:industrySlug" element={<IndustryDetail />} />
        <Route path="manufacturing" element={<Manufacturing />} />
        <Route
          path="manufacturing/quality-documents"
          element={<QualityDocuments />}
        />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="*" element={<Navigate to={`/${DEFAULT_LANG}`} replace />} />
    </Routes>
  );
}
