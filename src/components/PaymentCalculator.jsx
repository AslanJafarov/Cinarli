import { Suspense } from "react";
import { getI18n } from "../i18n/server";
import PaymentCalculatorForm from "./PaymentCalculatorForm";

export default async function PaymentCalculator() {
  const { content } = await getI18n();
  const { title, subtitle } = content.paymentCalculator;
  return (
    <section
      id="odenis"
      data-admin-preview="paymentCalculator"
      className="w-full scroll-mt-(--nav-h) bg-[#f6f4ef] px-page pb-[clamp(56px,6vw,120px)] pt-[clamp(40px,3.6vw,72px)] text-[#16201b]"
    >
      <h2 className="text-[clamp(34px,3.95vw,76px)] leading-[1.1]">{title}</h2>
      <p className="mt-[clamp(8px,0.8vw,16px)] text-[clamp(14px,1.2vw,23px)] text-[#6c6b65]">
        {subtitle}
      </p>
      {/* Keep the anchor in the static page while the form reads the selected apartment. */}
      <div className="mt-[clamp(28px,3.6vw,70px)] grid grid-cols-1 items-stretch gap-[clamp(20px,3.7vw,72px)] lg:grid-cols-[1075fr_693fr]">
        <Suspense fallback={<div aria-hidden="true" className="h-[830px] lg:h-[clamp(450px,36vw,710px)]" />}>
          <PaymentCalculatorForm />
        </Suspense>
      </div>
    </section>
  );
}
