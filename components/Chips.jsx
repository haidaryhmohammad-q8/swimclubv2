/* Chip — one single-choice tile (the design's time-slot look): title, a sub line, an optional seats line.
   ChipGroup — a labelled row of chips where one can be picked: used for period, shift and group. */
export function Chip({ title, sub, meta, tone, selected, disabled, onSelect }) {
  return (
    <button type="button" className="slot chip" aria-pressed={!!selected} disabled={!!disabled} onClick={onSelect}>
      <span className="chip-title">{title}</span>
      {sub && <span className="lvl">{sub}</span>}
      {meta && <span className={"seats" + (tone ? " " + tone : "")}>{meta}</span>}
    </button>
  );
}

export function ChipGroup({ label, items, value, onChange, hint }) {
  return (
    <div className="chip-group" role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      <div className="slot-grid">
        {items.map(({ id, ...item }) => (
          <Chip key={id} {...item} selected={id === value} onSelect={() => onChange(id)} />
        ))}
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
