import { useId } from "react";

/* ChildStepper — the −/+ pill counter for how many children are coming (48px buttons for thumbs). */
export default function ChildStepper({ label, value, min = 1, max = 6, fewerLabel, moreLabel, hint, onChange }) {
  const labelId = useId();
  return (
    <div className="child-stepper">
      <span className="field-label" id={labelId}>{label}</span>
      <div className="counter" role="group" aria-labelledby={labelId}>
        <button type="button" aria-label={fewerLabel} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label={moreLabel} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
