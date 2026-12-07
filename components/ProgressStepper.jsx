/* ProgressStepper — the booking steps bar from the design system (done = navy, current = cyan). */
export default function ProgressStepper({ steps, current, label }) {
  return (
    <ol className="stepper" aria-label={label}>
      {steps.map((s, i) => (
        <li key={s} className={i < current ? "done" : i === current ? "current" : undefined} aria-current={i === current ? "step" : undefined}>
          <span className="dot">{i + 1}</span>
          <span className="lbl">{s}</span>
        </li>
      ))}
    </ol>
  );
}
