"use client";
/* The booking journey: season → period, shift, group → children → discount → pay → confirmation.
   payMode "test": payment happens on Tap's page, then Tap sends the parent back here with ?tap_id=…
   payMode "demo": the payment is simulated. No database or login: everything lives in React state. */
import { useEffect, useRef, useState } from "react";
import { T } from "@/lib/i18n";
import { emptyBooking, makeT, priceOf, stepValid, validEmail, withCount } from "@/lib/booking";
import SiteHeader from "./SiteHeader";
import ProgressStepper from "./ProgressStepper";
import DiscountBadge from "./DiscountBadge";
import PayButton from "./PayButton";
import Money from "./Money";
import ConfirmationToast, { useToast } from "./ConfirmationToast";
import { SeasonStep, ScheduleStep, ChildrenStep, DiscountStep, PayStep, PaymentCheck, ConfirmationStep } from "./BookingSteps";

const STEPS = [SeasonStep, ScheduleStep, ChildrenStep, DiscountStep, PayStep];
const DONE = 5;

/* The booking has to survive the trip to Tap's page. This tab only, and cleared by "Book another". */
const SAVED = "ld-booking";
function readSaved(chargeId) {
  try {
    const s = JSON.parse(sessionStorage.getItem(SAVED));
    return s?.chargeId === chargeId ? s : null;
  } catch { return null; }
}

export default function BookingFlow({ payMode }) {
  const [lang, setLang] = useState("ar");
  const [b, setB] = useState(emptyBooking);
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [payError, setPayError] = useState(null); // "payFailed" | "payRefill" | "payError"
  const [check, setCheck] = useState(null); // null | "checking" | "pending"
  const returned = useRef(false);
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

  useEffect(() => {
    // Back from Tap's page: ask our server what really happened.
    const id = new URLSearchParams(window.location.search).get("tap_id");
    if (id && payMode === "test" && !returned.current) { returned.current = true; checkPayment(id); }
    // The browser's Back button can bring this page back frozen mid-payment.
    const onShow = e => { if (e.persisted) setBusy(false); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function checkPayment(id) {
    setCheck("checking");
    const saved = readSaved(id);
    const useLang = saved?.lang || lang;
    setLang(useLang);
    let data = null;
    try {
      const res = await fetch("/api/payment?tap_id=" + encodeURIComponent(id));
      if (res.ok) data = await res.json();
    } catch { /* offline: stays pending */ }
    if (!data || data.result === "pending") { setCheck("pending"); return; }

    const booking = withCount({ ...(saved?.b || emptyBooking()), ...data.booking }, data.booking.count);
    setB(booking);
    if (data.result === "paid") {
      // tap_id stays in the address, so a refresh shows the confirmation again.
      setConfirmed({ id: data.bookingId, phone: booking.parent.phone, total: data.total, rate: data.rate });
      setStep(DONE);
      showToast(T[useLang].toastConfirmed);
    } else {
      window.history.replaceState(null, "", "/");
      // Opened in another browser or tab: the names are not saved here, so say that they are needed again.
      const complete = stepValid(2, booking);
      setPayError(complete ? "payFailed" : "payRefill");
      setStep(complete ? 4 : 2);
    }
    setCheck(null);
  }

  function next() {
    if (!stepValid(step, b)) { setShowErrors(true); setAttempt(a => a + 1); return; }
    setShowErrors(false);
    setPayError(null);
    setStep(s => s + 1);
  }
  function back() {
    setShowErrors(false);
    setStep(s => Math.max(0, s - 1));
  }
  async function pay() {
    if (!stepValid(4, b) || (payMode === "test" && !validEmail(b.parent.email))) { setShowErrors(true); setAttempt(a => a + 1); return; }
    setBusy(true);
    setPayError(null);
    if (payMode === "test") {
      try {
        const { seasonId, periodId, shiftId, groupId, count, parent, payMethod } = b;
        const res = await fetch("/api/checkout", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ seasonId, periodId, shiftId, groupId, count, parent, payMethod })
        });
        if (!res.ok) throw new Error("checkout " + res.status);
        const { id, url } = await res.json();
        try { sessionStorage.setItem(SAVED, JSON.stringify({ chargeId: id, b, lang })); } catch { /* the charge itself carries enough */ }
        window.location.assign(url);
      } catch {
        setPayError("payError");
        setBusy(false);
      }
      return;
    }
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
    setPayError(null);
    try { sessionStorage.removeItem(SAVED); } catch { /* storage blocked */ }
    window.history.replaceState(null, "", "/");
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
      <SiteHeader t={t} onToggleLang={() => setLang(l => (l === "ar" ? "en" : "ar"))} onHome={() => { if (check) return; if (step === DONE) restart(); else setStep(0); }} />
      <main className="app-main">
        {step < DONE && !check && <ProgressStepper steps={T[lang].steps} current={step} label={t("stepsLabel")} />}

        <section className="step-panel card">
          {check
            ? <PaymentCheck t={t} pending={check === "pending"} />
            : step < DONE
            ? <Step b={b} t={t} setB={setB} showErrors={showErrors} payMode={payMode} payError={payError} />
            : <ConfirmationStep b={b} t={t} confirmed={confirmed} onCopy={copyBookingId} />}
        </section>

        {/* Sticky action bar: the next move is always one thumb away. */}
        {check !== "checking" && <div className={"action-bar" + (step === 4 ? " is-pay" : "")}>
          {check ? (
            <>
              <span className="spacer" />
              <button type="button" className="btn btn-primary" onClick={() => checkPayment(new URLSearchParams(window.location.search).get("tap_id"))}>{t("checkAgain")}</button>
            </>
          ) : step === DONE ? (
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
        </div>}
      </main>
      <ConfirmationToast toast={toast} />
    </>
  );
}
