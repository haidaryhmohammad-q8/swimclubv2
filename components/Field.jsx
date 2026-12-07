/* Form fields in the design's style: label, input, hint and an error that tells the fix. */
export function TextField({ id, label, value, onChange, error, hint, phone, ...inputProps }) {
  const input = (
    <input
      id={id}
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-invalid={!!error}
      aria-describedby={error ? id + "-err" : undefined}
      {...inputProps}
    />
  );
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {phone ? (
        <div className="phone-group">
          <span className="cc-btn"><span className="cc-iso">KW</span><span className="num">+965</span></span>
          {input}
        </div>
      ) : input}
      {hint && <p className="hint">{hint}</p>}
      {error && <div className="err" id={id + "-err"}>{error}</div>}
    </div>
  );
}

export function SelectField({ id, label, value, onChange, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={e => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? id + "-err" : undefined}>
        {children}
      </select>
      {error && <div className="err" id={id + "-err"}>{error}</div>}
    </div>
  );
}
