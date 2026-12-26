import { useId, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, AlertCircle, Check, ChevronDown } from "lucide-react";
import { company } from "@/data/company";
import { families } from "@/data/families";
import { getFamilyBySlug, getIndustryBySlug, getProductBySlug } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { Button } from "@/components/ui/Button";
import { StatefulButton } from "@/components/ui/stateful-button";
import { FLUENT_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const labelClass = "block text-[0.75rem] font-semibold tracking-[0.01em] text-green-900";

const inputClass =
  "mt-1.5 block h-11 w-full min-w-0 max-w-full rounded-lg border border-[#D4E5DC] bg-white px-3.5 text-base text-green-900 placeholder:text-[#7D968C] transition-[border-color,box-shadow] duration-200 hover:border-[#8FBBA7] focus:border-green-700 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-green-700/12 aria-[invalid=true]:border-[#B42318] aria-[invalid=true]:bg-[#FEF3F2]/30 sm:text-sm";

function FieldError({ id, message }) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          initial={prefersReduced ? false : { opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -3 }}
          transition={{ duration: 0.38, ease: FLUENT_EASE }}
          className="mt-1.5 text-xs font-medium text-[#B42318]"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function QuoteForm({ compact = false }) {
  const lang = useLang();
  const copy = useTranslations();
  const prefersReduced = useReducedMotion();
  const [searchParams] = useSearchParams();
  const idPrefix = useId();

  const productSlug = searchParams.get("product") ?? "";
  const familySlugParam = searchParams.get("family") ?? "";
  const industrySlugParam = searchParams.get("industry") ?? "";
  const topicParam = searchParams.get("topic") ?? "";
  const docsRequested = searchParams.get("docs") === "1";

  const resolvedProduct = useMemo(
    () => (productSlug ? getProductBySlug(productSlug) : null),
    [productSlug],
  );
  const resolvedIndustry = useMemo(
    () => (industrySlugParam ? getIndustryBySlug(industrySlugParam) : null),
    [industrySlugParam],
  );
  const initialFamilySlug = familySlugParam || resolvedProduct?.family || "";

  const [selectedFamilySlug, setSelectedFamilySlug] = useState(initialFamilySlug);

  const resolvedFamily = useMemo(
    () => (selectedFamilySlug ? getFamilyBySlug(selectedFamilySlug) : null),
    [selectedFamilySlug],
  );

  const productName = resolvedProduct
    ? getLocalized(resolvedProduct.name, lang)
    : productSlug;
  const familyName = resolvedFamily
    ? getLocalized(resolvedFamily.name, lang)
    : selectedFamilySlug;

  const [values, setValues] = useState(() => {
    const initialNotes = [];
    if (resolvedIndustry && topicParam) {
      initialNotes.push(`${getLocalized(resolvedIndustry.name, lang)} — ${topicParam}: `);
    } else if (topicParam) {
      initialNotes.push(`${topicParam}: `);
    }
    return {
      company: "",
      contactName: "",
      email: "",
      application: initialNotes.join("\n"),
      quantity: "",
      unit: "t",
      deliveryCountry: "",
      targetDate: "",
      docsTds: docsRequested,
      docsSds: docsRequested,
      docsBatch: false,
      consent: false,
      website: "", // honeypot
    };
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error

  function handleChange(field) {
    return (event) => {
      const nextValue =
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value;
      setValues((prev) => ({ ...prev, [field]: nextValue }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
      if (status === "error") {
        setStatus("idle");
      }
    };
  }

  function validate() {
    const nextErrors = {};
    if (!values.company.trim()) {
      nextErrors.company = copy.form.validation.company;
    }
    if (!values.contactName.trim()) {
      nextErrors.contactName = copy.form.validation.contactName;
    }
    if (!values.email.trim()) {
      nextErrors.email = copy.form.validation.emailRequired;
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = copy.form.validation.emailInvalid;
    }
    if (!values.application.trim()) {
      nextErrors.application = copy.form.validation.application;
    }
    if (!values.consent) {
      nextErrors.consent = copy.form.validation.consent;
    }
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstErrorField = Object.keys(nextErrors)[0];
      const el = document.getElementById(`${idPrefix}-${firstErrorField}`);
      el?.focus();
      return;
    }

    // Honeypot: silently succeed without sending
    if (values.website.trim() !== "") {
      setStatus("success");
      return;
    }

    const endpoint = import.meta.env.VITE_FORM_ENDPOINT?.trim();
    const accessKey = import.meta.env.VITE_FORM_ACCESS_KEY?.trim();

    if (!endpoint) {
      if (import.meta.env.DEV) {
        console.error(copy.form.configErrorDev);
      }
      setStatus("error");
      return;
    }

    const requestedDocuments = [
      values.docsTds && "TDS",
      values.docsSds && "SDS",
      values.docsBatch && "Batch-specific results",
    ].filter(Boolean);

    const payload = {
      ...(accessKey ? { access_key: accessKey } : {}),
      language: lang,
      pageUrl: typeof window !== "undefined" ? window.location.href : "",
      product: resolvedProduct?.slug || productSlug || "",
      productName: productName || "",
      family: resolvedFamily?.slug || selectedFamilySlug || "",
      familyName: familyName || "",
      industry: resolvedIndustry?.slug || "",
      company: values.company.trim(),
      contactName: values.contactName.trim(),
      email: values.email.trim(),
      application: values.application.trim(),
      quantity: values.quantity.trim(),
      unit: values.quantity.trim() ? values.unit : "",
      deliveryCountry: values.deliveryCountry.trim(),
      targetDate: values.targetDate,
      documentsRequested: requestedDocuments,
      consent: values.consent,
    };

    setStatus("submitting");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setStatus("error");
        return;
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const data = await response.json();
        if (data && data.success === false) {
          setStatus("error");
          return;
        }
      }

      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  function resetForm() {
    setValues({
      company: "",
      contactName: "",
      email: "",
      application: "",
      quantity: "",
      unit: "t",
      deliveryCountry: "",
      targetDate: "",
      docsTds: docsRequested,
      docsSds: docsRequested,
      docsBatch: false,
      consent: false,
      website: "",
    });
    setErrors({});
    setStatus("idle");
  }

  const docChips = [
    { key: "docsTds", short: "TDS", label: copy.form.docOptions.tds },
    { key: "docsSds", short: "SDS", label: copy.form.docOptions.sds },
    {
      key: "docsBatch",
      short: lang === "pl" ? "Partia" : "Batch",
      label: copy.form.docOptions.batch,
    },
  ];

  const hasPrefilledProducts = Boolean(productName);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "success" ? (
        <motion.div
          key="quote-success"
          role="status"
          aria-live="polite"
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.52, ease: FLUENT_EASE }}
          className="rounded-xl border border-mint bg-green-50 p-6 sm:p-8"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 size-5 shrink-0 text-green-700"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-base font-semibold text-green-900">
                {copy.form.successTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-green-900">
                {copy.form.successBody}
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-5 rounded-lg"
                onClick={resetForm}
              >
                {copy.form.sendAnother}
              </Button>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.form
          key="quote-form"
          onSubmit={handleSubmit}
          noValidate
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.45, ease: FLUENT_EASE }}
          className="space-y-5"
        >
          {/* Prefilled product context */}
          {productName && (
            <div className="rounded-lg border border-border bg-green-50/75 px-4 py-3 text-sm">
              <span className="block text-[0.6875rem] font-semibold tracking-[0.06em] text-green-700 uppercase">
                {copy.form.selectedProductLabel}
              </span>
              <span className="mt-0.5 block font-medium text-green-900">
                {productName}
              </span>
            </div>
          )}

          {/* Hidden honeypot field */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          >
            <label htmlFor={`${idPrefix}-website`}>{copy.form.honeypotLabel}</label>
            <input
              id={`${idPrefix}-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={handleChange("website")}
            />
          </div>

          {/* Row 1: Company | Contact name */}
          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${idPrefix}-company`} className={labelClass}>
                {copy.form.companyLabel}{" "}
                <span className="text-green-700" aria-hidden="true">*</span>
              </label>
              <input
                id={`${idPrefix}-company`}
                name="company"
                type="text"
                required
                autoComplete="organization"
                placeholder={copy.form.companyPlaceholder}
                value={values.company}
                onChange={handleChange("company")}
                aria-invalid={Boolean(errors.company)}
                aria-describedby={errors.company ? `${idPrefix}-company-error` : undefined}
                className={inputClass}
              />
              <FieldError id={`${idPrefix}-company-error`} message={errors.company} />
            </div>

            <div>
              <label htmlFor={`${idPrefix}-contactName`} className={labelClass}>
                {copy.form.contactNameLabel}{" "}
                <span className="text-green-700" aria-hidden="true">*</span>
              </label>
              <input
                id={`${idPrefix}-contactName`}
                name="contactName"
                type="text"
                required
                autoComplete="name"
                placeholder={copy.form.contactNamePlaceholder}
                value={values.contactName}
                onChange={handleChange("contactName")}
                aria-invalid={Boolean(errors.contactName)}
                aria-describedby={
                  errors.contactName ? `${idPrefix}-contactName-error` : undefined
                }
                className={inputClass}
              />
              <FieldError
                id={`${idPrefix}-contactName-error`}
                message={errors.contactName}
              />
            </div>
          </div>

          {/* Row 2: Business email | Delivery country */}
          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${idPrefix}-email`} className={labelClass}>
                {copy.form.emailLabel}{" "}
                <span className="text-green-700" aria-hidden="true">*</span>
              </label>
              <input
                id={`${idPrefix}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={copy.form.emailPlaceholder}
                value={values.email}
                onChange={handleChange("email")}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? `${idPrefix}-email-error` : undefined}
                className={inputClass}
              />
              <FieldError id={`${idPrefix}-email-error`} message={errors.email} />
            </div>

            <div>
              <label htmlFor={`${idPrefix}-deliveryCountry`} className={labelClass}>
                {copy.form.deliveryCountryLabel}
              </label>
              <input
                id={`${idPrefix}-deliveryCountry`}
                name="deliveryCountry"
                type="text"
                autoComplete="country-name"
                placeholder={copy.form.deliveryCountryPlaceholder}
                value={values.deliveryCountry}
                onChange={handleChange("deliveryCountry")}
                className={inputClass}
              />
            </div>
          </div>

          {/* Row 3: Product family (custom chevron) | Target date */}
          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            {!hasPrefilledProducts && (
              <div>
                <label htmlFor={`${idPrefix}-family`} className={labelClass}>
                  {copy.form.selectedFamilyLabel}
                </label>
                <div className="relative mt-1.5">
                  <select
                    id={`${idPrefix}-family`}
                    name="family"
                    value={selectedFamilySlug}
                    onChange={(event) => setSelectedFamilySlug(event.target.value)}
                    className={cn(
                      "block h-11 w-full cursor-pointer appearance-none rounded-lg border border-[#D4E5DC] bg-white pr-10 pl-3.5 text-base transition-[border-color,box-shadow] duration-200 hover:border-[#8FBBA7] focus:border-green-700 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-green-700/12 sm:text-sm",
                      selectedFamilySlug ? "text-green-900" : "text-[#7D968C]",
                    )}
                  >
                    <option value="" className="text-[#7D968C]">
                      {lang === "pl" ? "Wybierz grupę (opcjonalnie)" : "Select family (optional)"}
                    </option>
                    {families.map((family) => (
                      <option key={family.slug} value={family.slug} className="text-green-900">
                        {getLocalized(family.name, lang)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-brand-muted"
                  />
                </div>
              </div>
            )}

            <div className={hasPrefilledProducts ? "sm:col-span-2" : undefined}>
              <label htmlFor={`${idPrefix}-targetDate`} className={labelClass}>
                {copy.form.targetDateLabel}
              </label>
              <input
                id={`${idPrefix}-targetDate`}
                name="targetDate"
                type="date"
                value={values.targetDate}
                onChange={handleChange("targetDate")}
                className={cn(inputClass, "tabular-nums")}
              />
            </div>
          </div>

          {/* Row 4: Application or product */}
          <div>
            <label htmlFor={`${idPrefix}-application`} className={labelClass}>
              {copy.form.applicationLabel}{" "}
              <span className="text-green-700" aria-hidden="true">*</span>
            </label>
            <textarea
              id={`${idPrefix}-application`}
              name="application"
              required
              rows={compact ? 3 : 4}
              placeholder={copy.form.applicationPlaceholder}
              value={values.application}
              onChange={handleChange("application")}
              aria-invalid={Boolean(errors.application)}
              aria-describedby={
                errors.application ? `${idPrefix}-application-error` : undefined
              }
              className={cn(inputClass, "h-auto min-h-[104px] resize-y py-3 leading-relaxed")}
            />
            <FieldError
              id={`${idPrefix}-application-error`}
              message={errors.application}
            />
          </div>

          {/* Row 5: Balanced Quantity+Unit | Documents requested (aligned at h-11!) */}
          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${idPrefix}-quantity`} className={labelClass}>
                {copy.form.quantityLabel}
              </label>
              <div className="mt-1.5 flex h-11 overflow-hidden rounded-lg border border-[#D4E5DC] bg-white transition-[border-color,box-shadow] duration-200 hover:border-[#8FBBA7] focus-within:border-green-700 focus-within:ring-3 focus-within:ring-green-700/12">
                <input
                  id={`${idPrefix}-quantity`}
                  name="quantity"
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  placeholder={copy.form.quantityPlaceholder}
                  value={values.quantity}
                  onChange={handleChange("quantity")}
                  className="w-full min-w-0 bg-transparent px-3.5 text-base tabular-nums text-green-900 placeholder:text-[#7D968C] focus:outline-none sm:text-sm"
                />
                <span aria-hidden="true" className="my-2.5 w-px bg-[#D4E5DC]" />
                <div className="relative flex w-22 shrink-0 items-center bg-[#F8FCFA]">
                  <label htmlFor={`${idPrefix}-unit`} className="sr-only">
                    {copy.form.unitLabel}
                  </label>
                  <select
                    id={`${idPrefix}-unit`}
                    name="unit"
                    value={values.unit}
                    onChange={handleChange("unit")}
                    className="h-full w-full cursor-pointer appearance-none bg-transparent pr-7 pl-3 text-base font-medium text-green-900 focus:outline-none sm:text-sm"
                  >
                    <option value="kg">{copy.form.units.kg}</option>
                    <option value="t">{copy.form.units.t}</option>
                    <option value="L">{copy.form.units.L}</option>
                    <option value="m3">{copy.form.units.m3}</option>
                    <option value="other">{copy.form.units.other}</option>
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 size-3.5 text-brand-muted"
                  />
                </div>
              </div>
            </div>

            <fieldset>
              <legend className={labelClass}>{copy.form.documentsLegend}</legend>
              <div className="mt-1.5 flex min-h-11 flex-wrap items-center gap-2 sm:h-11 sm:flex-nowrap">
                {docChips.map((item) => {
                  const checked = values[item.key];
                  return (
                    <label
                      key={item.key}
                      title={item.label}
                      className={cn(
                        "inline-flex min-h-11 flex-1 basis-[calc(33.333%-0.375rem)] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-200 select-none focus-within:ring-2 focus-within:ring-green-700/20",
                        checked
                          ? "border-green-700 bg-green-50 text-green-900"
                          : "border-[#D4E5DC] bg-white text-brand-muted hover:border-[#8FBBA7] hover:text-green-900",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        aria-label={item.label}
                        onChange={handleChange(item.key)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex size-3.5 shrink-0 items-center justify-center rounded border transition-colors",
                          checked
                            ? "border-green-700 bg-green-700 text-white"
                            : "border-[#B8CEC4] bg-white",
                        )}
                      >
                        {checked && <Check className="size-2.5" strokeWidth={3} />}
                      </span>
                      <span>{item.short}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Live error banner */}
          <div aria-live="polite">
            <AnimatePresence initial={false}>
              {status === "error" && (
                <motion.div
                  key="error-banner"
                  role="alert"
                  initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.42, ease: FLUENT_EASE }}
                  className="flex items-start gap-2.5 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#7A271A]"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0 text-[#B42318]"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="font-semibold">{copy.form.errorTitle}: </span>
                    {copy.form.errorBody}{" "}
                    <a
                      href={`mailto:${company.email}`}
                      className="font-medium underline underline-offset-2"
                    >
                      {company.email}
                    </a>
                    .
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Balanced footer: GDPR consent left + Submit button right */}
          <div className="flex flex-col gap-4 border-t border-[#E3EFE9] pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="min-w-0 flex-1">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-brand-muted">
                <input
                  id={`${idPrefix}-consent`}
                  name="consent"
                  type="checkbox"
                  required
                  checked={values.consent}
                  onChange={handleChange("consent")}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={
                    errors.consent ? `${idPrefix}-consent-error` : undefined
                  }
                  className="mt-0.5 size-4 shrink-0 rounded border-[#B8CEC4] accent-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                />
                <span>
                  {copy.form.consentPrefix}{" "}
                  <Link
                    to={localePath(lang, "/privacy")}
                    className="font-medium text-green-700 underline underline-offset-2 hover:text-green-800"
                  >
                    {copy.form.consentLink}
                  </Link>
                  . <span className="text-green-700" aria-hidden="true">*</span>
                </span>
              </label>
              <FieldError
                id={`${idPrefix}-consent-error`}
                message={errors.consent}
              />
            </div>

            <StatefulButton
              status={status}
              idleLabel={copy.form.submit}
              submittingLabel={copy.form.submitting}
              successLabel={copy.form.successTitle}
              errorLabel={copy.form.submit}
              className="h-11 w-full shrink-0 rounded-lg px-7 text-sm font-semibold sm:w-auto"
            />
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
