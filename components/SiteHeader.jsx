/* Sticky header: logo + wordmark, and the Arabic/English toggle. */
export default function SiteHeader({ t, onToggleLang, onHome }) {
  const other = t.lang === "ar" ? "en" : "ar";
  return (
    <header className="site-header ld-header">
      <div className="header-inner">
        <a className="brand" href="/" onClick={e => { e.preventDefault(); onHome(); }}>
          <img src="/assets/Logos/logo.svg" alt="" width={40} height={40} />
          <span>{t("brand")}</span>
        </a>
        <div className="header-actions">
          <button type="button" className="lang-toggle" aria-label={t("langLabel")} onClick={onToggleLang}>
            <span aria-hidden="true">🌐</span>{" "}
            <span lang={other} style={{ fontFamily: other === "ar" ? "var(--font-arabic)" : "var(--font-sans)" }}>{t("langSwitch")}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
