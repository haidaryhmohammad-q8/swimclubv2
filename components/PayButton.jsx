import Money from "./Money";

/* PayButton — the one green call to action on the payment step: shows the amount, then a spinner while paying. */
export default function PayButton({ label, busyLabel, amount, lang, busy, disabled, onPay }) {
  return (
    <button
      type="button"
      className={"btn btn-cta btn-lg pay-button" + (busy ? " is-busy" : "")}
      disabled={!!disabled}
      aria-busy={!!busy}
      onClick={() => { if (!busy) onPay(); }}
    >
      {busy
        ? <><span className="spinner" aria-hidden="true" />{busyLabel}</>
        : <>{label} <Money amount={amount} lang={lang} /></>}
    </button>
  );
}
