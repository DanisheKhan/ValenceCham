import { useId, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { company } from "@/data/company";
import { getFamilyBySlug, getProductBySlug } from "@/lib/catalog";
import { getLocalized } from "@/lib/visibility";
import { localePath, useLang, useTranslations } from "@/i18n";
import { Button } from "@/components/ui/Button";
import { StatefulButton } from "@/components/ui/stateful-button";
import { cn } from "@/lib/utils";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const inputBaseClass =
  "mt-1.5 block w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-green-900 placeholder:text-brand-muted/75 transition-[border-color,box-shadow] duration-200 focus:border-green-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-700 aria-[invalid=true]:border-[#B42318]";

function FieldError({ id, message }) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          initial={prefersReduced ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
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
  const docsRequested = searchParams.get("docs") === "1";

  const resolvedProduct = useMemo(
    () => (productSlug ? getProductBySlug(productSlug) : null),
    [productSlug],
  );
  const resolvedFamily = useMemo(() => {
    const slug = familySlugParam || resolvedProduct?.family || "";
    return slug ? getFamilyBySlug(slug) : null;
  }, [familySlugParam, resolvedProduct]);

  const productName = resolvedProduct
    ? getLocalized(resolvedProduct.name, lang)
    : productSlug;
  const familyName = resolvedFamily
    ? getLocalized(resolvedFamily.name, lang)
    : familySlugParam;

  const [values, setValues] = useState(() => ({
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
    website: "", // honeypot
  }));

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
      family: resolvedFamily?.slug || familySlugParam || "",
      familyName: familyName || "",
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

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "success" ? (
        <motion.div
          key="quote-success"
          role="status"
          aria-live="polite"
          initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-mint bg-green-50 p-6 sm:p-8"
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
                className="mt-5"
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
          transition={{ duration: 0.2 }}
          className="space-y-5"
        >
          {/* Prefilled context (read-only) */}
          {(productName || familyName) && (
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-white px-4 py-3 text-sm sm:grid-cols-2">
              {familyName && (
                <div>
                  <span className="block text-[0.7rem] font-semibold tracking-[0.06em] text-green-700 uppercase">
                    {copy.form.selectedFamilyLabel}
                  </span>
                  <span className="mt-0.5 block font-medium text-green-900">
                    {familyName}
                  </span>
                </div>
              )}
              {productName && (
                <div>
                  <span className="block text-[0.7rem] font-semibold tracking-[0.06em] text-green-700 uppercase">
                    {copy.form.selectedProductLabel}
                  </span>
                  <span className="mt-0.5 block font-medium text-green-900">
                    {productName}
                  </span>
                </div>
              )}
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

          {/* Required row 1: Company + Contact name */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${idPrefix}-company`}
                className="block text-sm font-medium text-green-900"
              >
                {copy.form.companyLabel}{" "}
                <span className="text-green-700" aria-hidden="true">
                  *
                </span>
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
                aria-describedby={
                  errors.company ? `${idPrefix}-company-error` : undefined
                }
                className={inputBaseClass}
              />
              <FieldError
                id={`${idPrefix}-company-error`}
                message={errors.company}
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-contactName`}
                className="block text-sm font-medium text-green-900"
              >
                {copy.form.contactNameLabel}{" "}
                <span className="text-green-700" aria-hidden="true">
                  *
                </span>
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
                  errors.contactName
                    ? `${idPrefix}-contactName-error`
                    : undefined
                }
                className={inputBaseClass}
              />
              <FieldError
                id={`${idPrefix}-contactName-error`}
                message={errors.contactName}
              />
            </div>
          </div>

          {/* Required: Business email */}
          <div>
            <label
              htmlFor={`${idPrefix}-email`}
              className="block text-sm font-medium text-green-900"
            >
              {copy.form.emailLabel}{" "}
              <span className="text-green-700" aria-hidden="true">
                *
              </span>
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
              className={inputBaseClass}
            />
            <FieldError id={`${idPrefix}-email-error`} message={errors.email} />
          </div>

          {/* Required: Application or product */}
          <div>
            <label
              htmlFor={`${idPrefix}-application`}
              className="block text-sm font-medium text-green-900"
            >
              {copy.form.applicationLabel}{" "}
              <span className="text-green-700" aria-hidden="true">
                *
              </span>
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
              className={cn(inputBaseClass, "resize-y")}
            />
            <FieldError
              id={`${idPrefix}-application-error`}
              message={errors.application}
            />
          </div>

          {/* Optional volume + unit + delivery + date */}
          <div
            className={cn(
              "grid grid-cols-1 gap-4",
              compact ? "sm:grid-cols-2" : "sm:grid-cols-3",
            )}
          >
            <div
              className={
                compact
                  ? "grid grid-cols-5 gap-3 sm:col-span-2"
                  : "grid grid-cols-5 gap-2 sm:col-span-1"
              }
            >
              <div className="col-span-3">
                <label
                  htmlFor={`${idPrefix}-quantity`}
                  className="block text-sm font-medium text-green-900"
                >
                  {copy.form.quantityLabel}
                </label>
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
                  className={cn(inputBaseClass, "tabular-nums")}
                />
              </div>
              <div className="col-span-2">
                <label
                  htmlFor={`${idPrefix}-unit`}
                  className="block text-sm font-medium text-green-900"
                >
                  {copy.form.unitLabel}
                </label>
                <select
                  id={`${idPrefix}-unit`}
                  name="unit"
                  value={values.unit}
                  onChange={handleChange("unit")}
                  className={inputBaseClass}
                >
                  <option value="kg">{copy.form.units.kg}</option>
                  <option value="t">{copy.form.units.t}</option>
                  <option value="L">{copy.form.units.L}</option>
                  <option value="m3">{copy.form.units.m3}</option>
                  <option value="other">{copy.form.units.other}</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-deliveryCountry`}
                className="block text-sm font-medium text-green-900"
              >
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
                className={inputBaseClass}
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-targetDate`}
                className="block text-sm font-medium text-green-900"
              >
                {copy.form.targetDateLabel}
              </label>
              <input
                id={`${idPrefix}-targetDate`}
                name="targetDate"
                type="date"
                value={values.targetDate}
                onChange={handleChange("targetDate")}
                className={cn(inputBaseClass, "tabular-nums")}
              />
            </div>
          </div>

          {/* Document request checkboxes — clean borderless legend above subtle panel */}
          <fieldset className="rounded-xl border border-border bg-green-50/40 p-4">
            <legend className="sr-only">{copy.form.documentsLegend}</legend>
            <p
              aria-hidden="true"
              className="text-sm font-medium text-green-900"
            >
              {copy.form.documentsLegend}
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { key: "docsTds", label: copy.form.docOptions.tds },
                { key: "docsSds", label: copy.form.docOptions.sds },
                { key: "docsBatch", label: copy.form.docOptions.batch },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-2 rounded-lg border border-border bg-white px-3 py-2 text-xs leading-snug font-medium text-green-900 transition-colors duration-300 hover:border-green-700/40 hover:bg-green-50"
                >
                  <input
                    type="checkbox"
                    checked={values[item.key]}
                    onChange={handleChange(item.key)}
                    className="mt-0.5 size-4 shrink-0 rounded border-border accent-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* GDPR Consent */}
          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-green-900">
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
                className="mt-1 size-4 shrink-0 rounded border-border accent-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              />
              <span>
                {copy.form.consentPrefix}{" "}
                <Link
                  to={localePath(lang, "/privacy")}
                  className="font-medium text-green-700 underline underline-offset-4 hover:text-green-800"
                >
                  {copy.form.consentLink}
                </Link>
                .{" "}
                <span className="text-green-700" aria-hidden="true">
                  *
                </span>
              </span>
            </label>
            <FieldError
              id={`${idPrefix}-consent-error`}
              message={errors.consent}
            />
          </div>

          {/* Live region for submission error */}
          <div aria-live="polite">
            <AnimatePresence initial={false}>
              {status === "error" && (
                <motion.div
                  key="error-banner"
                  role="alert"
                  initial={prefersReduced ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-start gap-3 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#7A271A]"
                >
                  <AlertCircle
                    className="mt-0.5 size-4 shrink-0 text-[#B42318]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">{copy.form.errorTitle}</p>
                    <p className="mt-1 leading-relaxed">
                      {copy.form.errorBody}{" "}
                      <a
                        href={`mailto:${company.email}`}
                        className="font-medium underline underline-offset-2"
                      >
                        {company.email}
                      </a>
                      .
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Aceternity StatefulButton (strictly reflects real HTTP status) */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <p className="text-xs text-brand-muted">
              <span className="text-green-700">*</span> {copy.form.requiredNote}
            </p>
            <StatefulButton
              status={status}
              idleLabel={copy.form.submit}
              submittingLabel={copy.form.submitting}
              successLabel={copy.form.successTitle}
              errorLabel={copy.form.submit}
            />
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
