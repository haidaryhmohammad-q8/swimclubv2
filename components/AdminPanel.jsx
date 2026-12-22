"use client";
/* /admin: sign in, find a booking, read its full payment history, refund it. */
import { useEffect, useRef, useState } from "react";
import { T } from "@/lib/i18n";
import { ADMIN_T } from "@/lib/admin-i18n";
import { findGroup, findPeriod, findSeason, findShift, ltr } from "@/lib/booking";
import SiteHeader from "./SiteHeader";
import Money from "./Money";
import { TextField } from "./Field";
import ConfirmationToast, { useToast } from "./ConfirmationToast";

const STATUSES = ["pending", "paid", "failed", "expired", "refunded"];

function makeAdminT(lang) {
  const t = (key, vars) => {
    let s = ADMIN_T[lang][key] ?? T[lang][key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace("{" + k + "}", () => v);
    return s;
  };
  t.lang = lang;
  t.L = obj => obj[lang];
  return t;
}

async function call(path, init) {
  try {
    const res = await fetch("/api/admin/" + path, { ...init, headers: { "Content-Type": "application/json" } });
    const data = await res.json();
    return res.ok ? data : { error: data.error || "unavailable" };
  } catch { return { error: "unavailable" }; }
}

export default function AdminPanel() {
  const [lang, setLang] = useState("ar");
  const [view, setView] = useState("loading"); // "loading" | "signin" | "list"
  const [data, setData] = useState({ bookings: [], more: false, email: "" });
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState(null);
  const [asking, setAsking] = useState(null); // the booking in the refund dialog
  const [toast, showToast] = useToast();
  const latest = useRef(0);
  const t = makeAdminT(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = `${T[lang].brand} — ${ADMIN_T[lang].adminTitle}`;
  }, [lang]);

  async function load(first) {
    const turn = ++latest.current;
    const r = await call("bookings?" + new URLSearchParams({ q, status }));
    if (turn !== latest.current) return; // a newer search is on its way
    if (r.error === "signed_out") {
      setData({ bookings: [], more: false, email: "" });
      setError(first ? null : "signed_out");
      setView("signin");
    } else if (r.error) {
      setError(r.error);
      setView(v => (v === "loading" ? "signin" : v));
    } else {
      setError(null);
      setData(r);
      setView("list");
    }
  }
  useEffect(() => { load(true); }, []);
  useEffect(() => {
    if (view !== "list") return;
    const wait = setTimeout(() => load(), 300);
    return () => clearTimeout(wait);
  }, [q, status]);

  async function signOut() {
    latest.current++;
    await call("session", { method: "DELETE" });
    setData({ bookings: [], more: false, email: "" });
    setQ(""); setStatus(""); setError(null);
    setView("signin");
  }

  async function refund(id) {
    const r = await call("refund", { method: "POST", body: JSON.stringify({ id }) });
    if (r.error === "signed_out") { setAsking(null); setError("signed_out"); setView("signin"); return; }
    await load();
    if (r.error) return r.error;
    if (["FAILED", "REJECTED"].includes(r.refund)) return "refund_failed";
    setAsking(null);
    showToast(t(r.status === "refunded" ? "doneRefund" : "sentRefund"));
  }

  return (
    <>
      <SiteHeader t={t} onToggleLang={() => setLang(l => (l === "ar" ? "en" : "ar"))} onHome={() => window.location.assign("/")} />
      <main className="app-main admin-main">
        {view === "loading" && <section className="step-panel card"><p className="step-sub" role="status">{t("loading")}</p></section>}
        {view === "signin" && <SignIn t={t} notice={error} onDone={() => { setError(null); load(); }} />}
        {view === "list" && (
          <>
            <div className="admin-head">
              <div>
                <h1 className="step-title">{t("adminTitle")}</h1>
                <p className="step-sub"><span dir="ltr">{data.email}</span></p>
              </div>
              <button type="button" className="btn btn-outline" onClick={signOut}>{t("signOut")}</button>
            </div>
            <section className="admin-tools card">
              <div className="admin-search">
                <TextField id="admin-q" type="search" label={t("search")} placeholder={t("searchHint")} value={q} onChange={setQ} />
                <button type="button" className="btn btn-outline" onClick={() => load()}>{t("refresh")}</button>
              </div>
              <div className="admin-filters" role="group" aria-label={t("filter")}>
                {["", ...STATUSES].map(s => (
                  <button key={s} type="button" className="admin-filter" aria-pressed={status === s} onClick={() => setStatus(s)}>
                    {s ? t("st_" + s) : t("all")}
                  </button>
                ))}
              </div>
            </section>
            {error && <div className="alert alert-error" role="alert">{t(error)}</div>}
            {!data.bookings.length && <p className="step-sub">{t("none")}</p>}
            <ul className="admin-list">
              {data.bookings.map(b => <BookingRow key={b.id} b={b} t={t} onRefund={() => setAsking(b)} />)}
            </ul>
            {data.more && <p className="hint">{t("more")}</p>}
          </>
        )}
      </main>
      {asking && <RefundDialog b={asking} t={t} onClose={() => setAsking(null)} onRefund={refund} />}
      <ConfirmationToast toast={toast} />
    </>
  );
}

function SignIn({ t, notice, onDone }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await call("session", { method: "POST", body: JSON.stringify({ email, password }) });
    setBusy(false);
    if (r.error) setError(r.error);
    else onDone();
  }
  const shown = error || notice;
  return (
    <form className="step-panel card admin-signin" onSubmit={submit}>
      <div>
        <h1 className="step-title">{t("signInTitle")}</h1>
        <p className="step-sub">{t("signInSub")}</p>
      </div>
      {shown && !busy && <div className="alert alert-error" role="alert">{t(shown)}</div>}
      <TextField id="admin-email" type="email" dir="ltr" autoComplete="username" required label={t("email")} value={email} onChange={setEmail} />
      <TextField id="admin-password" type="password" dir="ltr" autoComplete="current-password" required label={t("password")} value={password} onChange={setPassword} />
      <button type="submit" className="btn btn-cta btn-lg" disabled={busy}>{t(busy ? "signingIn" : "signIn")}</button>
    </form>
  );
}

const StatusTag = ({ status, t }) => <span className={"status-tag is-" + status}>{t("st_" + status)}</span>;

function When({ at, lang }) {
  const text = new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB", {
    timeZone: "Asia/Kuwait", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit"
  }).format(new Date(at));
  return <time dateTime={at}>{text}</time>;
}

function refundNote(b) {
  if (b.payment_status !== "paid" || !b.tap_refund_status) return null;
  if (b.tap_refund_status === "REQUESTED") return "refundUnsure";
  return ["FAILED", "REJECTED"].includes(b.tap_refund_status) ? "refundRefused" : "refundWaiting";
}

function BookingRow({ b, t, onRefund }) {
  const ids = { seasonId: b.service_id, periodId: b.period_id, shiftId: b.shift_id, groupId: b.group_id };
  const season = findSeason(ids), period = findPeriod(ids), shift = findShift(ids), group = findGroup(ids);
  const note = refundNote(b);
  return (
    <li className="admin-booking card">
      <div className="admin-booking-top">
        <div>
          <strong className="num admin-no" dir="ltr">{b.booking_no}</strong>
          <span className="admin-parent">{b.parent_name}</span>
        </div>
        <StatusTag status={b.payment_status} t={t} />
        <span className="admin-amount"><Money amount={Number(b.amount)} lang={t.lang} /></span>
      </div>
      <dl className="admin-facts">
        <div><dt>{t("when")}</dt><dd>{season ? t.L(season.name) : b.service_id}{period && ` · ${t.L(period.name)}`}{shift && ` · ${ltr(shift.time)}`}</dd></div>
        <div><dt>{t("group")}</dt><dd>{group ? t.L(group.name) : b.group_id}</dd></div>
        <div><dt>{t("children")}</dt><dd>{b.children.map(c => `${c.name} (${c.age})`).join(t.lang === "ar" ? "، " : ", ")}</dd></div>
        <div><dt>{t("mobile")}</dt><dd className="num" dir="ltr">+965 {b.parent_phone}</dd></div>
      </dl>
      {b.needs_review && <div className="alert alert-error">{t("review", { why: ltr(b.needs_review) })}</div>}
      {note && <p className={"hint" + (note === "refundWaiting" ? "" : " warn")}>{t(note)}</p>}
      <div className="admin-booking-end">
        <details className="admin-history">
          <summary>{t("historyCount", { n: b.payment_events.length })}</summary>
          <ol tabIndex={0} aria-label={t("history")}>
            {b.payment_events.map(e => (
              <li key={e.id}>
                <div className="admin-change">
                  {e.old_status ? <StatusTag status={e.old_status} t={t} /> : <span>{t("created")}</span>}
                  <span className="admin-arrow" aria-hidden="true">{t.lang === "ar" ? "←" : "→"}</span>
                  <StatusTag status={e.new_status} t={t} />
                </div>
                <div className="admin-meta">
                  <When at={e.created_at} lang={t.lang} /> · {t("src_" + e.source)} <bdi className="num">({e.source})</bdi> · {t("by", { who: "\u2068" + e.actor + "\u2069" })}
                </div>
              </li>
            ))}
          </ol>
        </details>
        {b.payment_status === "paid" && note !== "refundWaiting" && (
          <button type="button" className="btn btn-outline" onClick={onRefund}>{t("refund")}</button>
        )}
      </div>
    </li>
  );
}

function RefundDialog({ b, t, onClose, onRefund }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => { ref.current.showModal(); }, []);

  async function go() {
    setBusy(true);
    setError(null);
    const failed = await onRefund(b.id);
    if (failed) { setError(failed); setBusy(false); }
  }
  return (
    <dialog ref={ref} className="admin-dialog" aria-labelledby="refund-title" aria-describedby="refund-body"
      onCancel={e => { if (busy) e.preventDefault(); }} onClose={onClose}>
      <div className="sd-content">
        <div className="sd-header">
          <div>
            <h2 className="sd-title" id="refund-title">{t("refundAsk")}</h2>
            <p className="sd-desc" id="refund-body">{t("refundBody", { no: ltr(b.booking_no), name: b.parent_name })}</p>
          </div>
        </div>
        <div className="pay-total"><span>{t("amount")}</span><strong><Money amount={Number(b.amount)} lang={t.lang} /></strong></div>
        {error && <div className="alert alert-error" role="alert">{t(error)}</div>}
        <div className="sd-footer">
          <button type="button" className="btn btn-outline" onClick={() => ref.current.close()} disabled={busy}>{t("cancel")}</button>
          <button type="button" className="btn btn-primary" onClick={go} disabled={busy}>{t(busy ? "refunding" : "confirmRefund")}</button>
        </div>
      </div>
    </dialog>
  );
}
