"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useI18n } from "../i18n/client";
import { formatArea, translate } from "../i18n/format";
import { apartmentCreditPlan, calculatePayment, creditDownPayment, standardCredit } from "../lib/calculator";
import CallbackLink from "./CallbackLink";

function moneyInput(value) {
  if (value === null) return "";
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function formatNumber(value, locale) {
  // Keep space grouping across languages and preserve fractional AZN.
  const amount = value.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).replaceAll(",", " ");
  return locale === "en" ? amount : amount.replace(".", ",");
}

export default function PaymentCalculatorForm() {
  const { content } = useI18n();
  const apartmentId = useSearchParams().get("apartment") || null;
  const apartment = content.apartments.find(({ id }) => id === apartmentId);
  const plan = apartmentCreditPlan(apartment);
  // Only direct visits use the sample price. A missing listing has no quoted price.
  const initialPrice = apartmentId === null ? content.paymentCalculator.price : plan?.price ?? null;
  return <Calculator key={apartmentId ?? ""} apartment={apartment} plan={plan} initialPrice={initialPrice} />;
}

function Calculator({ apartment, plan, initialPrice }) {
  const { locale, content } = useI18n();
  const { paymentCalculator: settings, ui } = content;
  const { formTitle, planTitle, currency } = settings;
  const [price, setPrice] = useState(moneyInput(initialPrice));
  const [customMonths, setCustomMonths] = useState(String(settings.months));
  const confirmPrice = initialPrice === null && price === "";
  const months = confirmPrice ? "" : plan?.months ?? customMonths;
  const percent = plan?.percent ?? standardCredit.percent;
  const downPayment = creditDownPayment(price, percent);
  const t = ui.payment;

  const result = calculatePayment(price, downPayment, months);
  const valid = result !== null;
  const monthly = plan ? result?.quotedMonthly : result?.monthly;
  const errors = {
    price: downPayment === null,
    months: !confirmPrice && (!Number.isInteger(Number(months)) || Number(months) <= 0),
  };
  const termText = translate(ui.common.months, { count: months }, locale);

  const priceLabel = apartment ? [
    t.price,
    translate(ui.common.rooms, { count: apartment.rooms }, locale),
    translate(ui.common.area, { value: formatArea(apartment.area, locale) }),
  ].join(" · ") : t.price;
  const fields = [
    { id: "calc-price", name: "price", label: priceLabel, value: price, unit: currency, step: 0.01, onChange: setPrice },
    {
      id: "calc-down",
      name: "downPayment",
      label: confirmPrice ? t.downPayment : translate(t.creditDownPayment, { percent }),
      value: moneyInput(downPayment),
      unit: currency,
      step: 0.01,
    },
    {
      id: "calc-months",
      name: "months",
      label: t.term,
      value: months,
      unit: t.monthsUnit,
      step: 1,
      onChange: plan || confirmPrice ? undefined : setCustomMonths,
    },
  ];

  const planRows = [
    [t.downPayment, valid ? `${result.percent}%` : "\u2014"],
    [t.remaining, valid ? `${formatNumber(result.remaining, locale)} ${currency}` : "\u2014"],
    [t.term, valid ? termText : "\u2014"],
  ];

  return (
    <>
      {/* Recalculate the existing estimate from the current inputs. */}
      <form noValidate onSubmit={(event) => {
        event.preventDefault();
        if (!valid) event.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
        else document.getElementById("calc-result")?.focus();
      }} className="rounded-[clamp(20px,2.25vw,44px)] bg-white pb-[clamp(22px,2.15vw,42px)] pl-[clamp(20px,2.35vw,46px)] pr-[clamp(20px,3.45vw,68px)] pt-[clamp(22px,2.3vw,46px)]">
        <h3 className="text-[clamp(20px,1.8vw,36px)] leading-tight">
          {formTitle}
        </h3>

        <div className="mt-[clamp(18px,2.2vw,44px)] space-y-[clamp(12px,1.25vw,24px)]">
          {fields.map((field) => (
            <div key={field.id}>
              <label
                htmlFor={field.id}
                className="block text-[clamp(11px,0.9vw,18px)] text-[#6c6b65]"
              >
                {field.label}
              </label>
              <div className="relative mt-[clamp(6px,0.65vw,12px)]">
                <input
                  id={field.id}
                  type="number"
                  inputMode={field.step === 1 ? "numeric" : "decimal"}
                  min={field.step}
                  step={field.step}
                  value={field.value}
                  readOnly={!field.onChange}
                  onChange={field.onChange ? (event) => field.onChange(event.target.value) : undefined}
                  aria-invalid={errors[field.name] || undefined}
                  aria-describedby={errors[field.name] ? "calc-error" : undefined}
                  className="h-[clamp(46px,4.05vw,80px)] w-full min-w-0 rounded-[clamp(12px,1.1vw,22px)] bg-[#f6f4ef] pl-[clamp(16px,1.75vw,34px)] pr-[clamp(56px,5vw,96px)] text-[clamp(14px,1.2vw,23px)] outline-none [appearance:textfield] read-only:bg-[#edf3ed] read-only:text-[#24503a] focus:ring-2 focus:ring-[#24503a]/30 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[clamp(16px,1.75vw,34px)] top-1/2 -translate-y-1/2 text-[clamp(14px,1.2vw,23px)] text-[#6c6b65]"
                >
                  {field.unit}
                </span>
              </div>
            </div>
          ))}
        </div>

        {confirmPrice ? (
          <p id="calc-error" role="status" className="mt-4 text-sm text-[#24503a]">{t.confirmPrice}</p>
        ) : !valid && <p id="calc-error" role="alert" className="mt-4 text-sm text-[#9b2f22]">{t.invalid}</p>}
        <button
          type="submit"
          className="mt-[clamp(20px,2vw,40px)] h-[clamp(46px,3.85vw,76px)] w-full cursor-pointer rounded-full bg-[#13271f] text-[clamp(12px,1vw,19px)] uppercase tracking-[0.02em] text-white sm:w-[38%]"
        >
          {t.calculate}
        </button>
      </form>

      {/* Sample plan */}
      <aside id="calc-result" tabIndex={-1} aria-live="polite" className="flex flex-col rounded-[clamp(20px,2.25vw,44px)] bg-[#13271f] px-[clamp(20px,2.85vw,56px)] pb-[clamp(20px,1.85vw,36px)] pt-[clamp(24px,3vw,58px)] text-white">
        <p className="text-[clamp(13px,1.1vw,21px)] text-white/80">
          {planTitle}
        </p>
        <p className="mt-[clamp(16px,2vw,40px)] text-[clamp(34px,3.5vw,68px)] leading-none max-[360px]:text-[28px]">
          {valid ? formatNumber(monthly, locale) : "\u2014"} {currency}
        </p>
        <p className="mt-[clamp(6px,0.7vw,14px)] text-[clamp(13px,1.1vw,21px)] text-white/85">
          {t.monthly}
        </p>

        <dl className="mt-[clamp(18px,2.3vw,44px)]">
          {planRows.map(([label, value]) => (
            <div
              key={label}
              className="flex h-[clamp(46px,4.4vw,86px)] items-center justify-between gap-4 border-b border-white/15"
            >
              <dt className="text-[clamp(11px,0.9vw,18px)] text-white/75">
                {label}
              </dt>
              <dd className="text-[clamp(13px,1vw,20px)]">{value}</dd>
            </div>
          ))}
        </dl>

        {plan && (
          <p className="mt-4 text-[clamp(12px,0.9vw,16px)] leading-relaxed text-white/80">
            {t.scheduleNote}
          </p>
        )}

        {/* Pinned to the bottom when the card is taller than its content */}
        <div className="mt-auto pt-[clamp(20px,1.6vw,32px)]">
          <CallbackLink
            source="calculator"
            className="flex items-center justify-center h-[clamp(46px,3.8vw,74px)] w-full cursor-pointer rounded-full bg-[#ebe3c6] text-[clamp(12px,0.95vw,18px)] uppercase tracking-[0.02em] text-[#16201b]"
          >
            {t.talkToManager}
          </CallbackLink>
        </div>
      </aside>
    </>
  );
}
