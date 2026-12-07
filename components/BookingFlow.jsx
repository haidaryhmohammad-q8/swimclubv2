"use client";
/* The booking journey: season → period, shift, group → children → discount → pay → confirmation.
   Demo only: no database, login or real payment. Everything lives in React state. */
import { useEffect, useState } from "react";
import { T } from "@/lib/i18n";
import { emptyBooking, makeT, priceOf, stepValid } from "@/lib/booking";
import SiteHeader from "./SiteHeader";
import ProgressStepper from "./ProgressStepper";
import DiscountBadge from "./DiscountBadge";
import PayButton from "./PayButton";
import Money from "./Money";
import ConfirmationToast, { useToast } from "./ConfirmationToast";
import { SeasonStep, ScheduleStep, ChildrenStep, DiscountStep, PayStep, ConfirmationStep } from "./BookingSteps";

const STEPS = [SeasonStep, ScheduleStep, ChildrenStep, DiscountStep, PayStep];
const DONE = 5;

export default function BookingFlow() {
  const [lang, setLang] = useState("ar");
  const [b, setB] = useState(emptyBooking);
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [toast, showToast] = useToast();
  const t = makeT(lang);
  const pr = priceOf(b);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  useEffect(() => {
    document.title = `${T[lang].brand} — ${step < DONE ? T[lang].steps[step] : T[lang].doneTitle}`;
  }, [lang, step]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);
  useEffect(() => {
    // After a failed Continue, take the parent straight to the first field to fix.
    if (attempt) document.querySelector('[aria-invalid="true"]')?.focus();
  }, [attempt]);

  function next() {
    if (!stepValid(step, b)) { setShowErrors(true); setAttempt(a => a + 1); return; }
    setShowErrors(false);
    setStep(s => s + 1);
  }
  function back() {
    setShowErrors(false);
    setStep(s => Math.max(0, s - 1));
  }
  function pay() {
    if (!stepValid(4, b)) { setShowErrors(true); setAttempt(a => a + 1); return; }
    setBusy(true);
    setTimeout(() => {
      setConfirmed({ id: "LD-" + (1000 + Math.floor(Math.random() * 9000)), phone: b.parent.phone, total: pr.total, rate: pr.rate });
      setBusy(false);
      setShowErrors(false);
      setStep(DONE);
      showToast(T[lang].toastConfirmed);
    }, 1400);
  }
  function restart() {
    setB(emptyBooking());
    setConfirmed(null);
    setShowErrors(false);
    setStep(0);
  }
  async function copyBookingId() {
    try { await navigator.clipboard.writeText(confirmed.id); } catch { /* clipboard blocked: still fine to show */ }
    showToast(t("copied"), 2200);
  }

  const Step = STEPS[step];
  const showTotal = step === 2 || step === 3;

  return (
    <>
      <SiteHeader t={t} onToggleLang={() => setLang(l => (l === "ar" ? "en" : "ar"))} onHome={() => { if (step === DONE) restart(); else setStep(0); }} />
      <main className="app-main">
        {step < DONE && <ProgressStepper steps={T[lang].steps} current={step} label={t("stepsLabel")} />}

        <section className="step-panel card">
          {step < DONE
            ? <Step b={b} t={t} setB={setB} showErrors={showErrors} />
            : <ConfirmationStep b={b} t={t} confirmed={confirmed} onCopy={copyBookingId} />}
        </section>

        {/* Sticky action bar: the next move is always one thumb away. */}
        <div className={"action-bar" + (step === 4 ? " is-pay" : "")}>
          {step === DONE ? (
            <>
              <span className="spacer" />
              <button type="button" className="btn btn-primary" onClick={restart}>{t("bookAnother")}</button>
            </>
          ) : (
            <>
              {showTotal ? (
                <div className="action-total">
                  <small>{t("total")}</small>
                  <span className="action-amount">
                    <Money amount={pr.total} lang={lang} />
                    <DiscountBadge percent={pr.rate} label={t("off", { n: pr.rate })} />
                  </span>
                </div>
              ) : <span className="spacer" />}
              {step > 0 && <button type="button" className="btn btn-outline" onClick={back} disabled={busy}>{t("back")}</button>}
              {step === 4
                ? <PayButton label={t("pay")} busyLabel={t("processing")} amount={pr.total} lang={lang} busy={busy} onPay={pay} />
                : <button type="button" className="btn btn-primary" onClick={next} disabled={step < 2 && !stepValid(step, b)}>{t("continue")}</button>}
            </>
          )}
        </div>
      </main>
      <ConfirmationToast toast={toast} />
    </>
  );
}
