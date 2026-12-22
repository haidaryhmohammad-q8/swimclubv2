/* The six screens of the journey. Each gets the booking (b), a translator (t) and an updater. */
import { SEASONS, SHIFTS, GROUPS, PAY_METHODS } from "@/lib/data";
import {
  ltr, findSeason, findPeriod, findShift, findGroup, activeChildren,
  seatsFor, maxChildren, withCount, normalize, discountRate, priceOf, validName, validPhone, validEmail
} from "@/lib/booking";
import SeasonCard from "./SeasonCard";
import { ChipGroup } from "./Chips";
import ChildStepper from "./ChildStepper";
import DiscountBadge from "./DiscountBadge";
import Money from "./Money";
import { TextField, SelectField } from "./Field";
import { CheckIcon } from "./icons";

const IMG = "/assets/Illustrations/";
const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function StepHead({ title, sub, eyebrow }) {
  return (
    <div className="step-head">
      {eyebrow && <p className="eyebrow script">{eyebrow}</p>}
      <h1 className="step-title">{title}</h1>
      {sub && <p className="step-sub">{sub}</p>}
    </div>
  );
}

function PayAlert({ t, payError }) {
  return payError && (
    <div className="alert alert-error" role="alert">
      <span aria-hidden="true">⚠️</span>
      <div><strong>{t(payError + "Title")}</strong>{t(payError + "Body")}</div>
    </div>
  );
}

/* 1 · Season */
export function SeasonStep({ b, t, setB, prices }) {
  return (
    <>
      <StepHead title={t("s0Title")} sub={t("s0Sub")} eyebrow={t("eyebrow")} />
      <div className="season-grid">
        {SEASONS.filter(s => prices[s.id] != null).map(s => (
          <SeasonCard
            key={s.id}
            name={t.L(s.name)} dates={t.L(s.dates)} blurb={t.L(s.blurb)} tag={s.tag && t.L(s.tag)}
            price={prices[s.id]} perChild={t("perChild")} image={IMG + s.image} lang={t.lang}
            selected={s.id === b.seasonId}
            onSelect={() => setB(p => (p.seasonId === s.id ? p : { ...p, seasonId: s.id, periodId: null, groupId: null }))}
          />
        ))}
      </div>
    </>
  );
}

/* 2 · Period, shift, group */
export function ScheduleStep({ b, t, setB }) {
  const season = findSeason(b);
  const ready = !!(b.periodId && b.shiftId);
  const groups = GROUPS.map(g => {
    const seats = seatsFor(b, g.id);
    return {
      id: g.id, title: t.L(g.name), sub: t("ages", { a: ltr(g.ages) }),
      meta: seats == null ? null : seats === 0 ? t("full") : seats === 1 ? t("seatLeft") : t("seatsLeft", { n: seats }),
      tone: seats == null ? null : seats === 0 ? "none" : seats <= 2 ? "low" : null,
      disabled: !ready || seats === 0
    };
  });
  return (
    <>
      <StepHead title={t("s1Title")} sub={t("s1Sub")} />
      <ChipGroup
        label={t("period")} value={b.periodId}
        items={season.periods.map(p => ({ id: p.id, title: t.L(p.name), sub: t.L(p.dates), meta: t("sessions", { n: p.sessions }), tone: "info" }))}
        onChange={id => setB(p => normalize({ ...p, periodId: id }))}
      />
      <ChipGroup
        label={t("shift")} value={b.shiftId}
        items={SHIFTS.map(x => ({ id: x.id, title: t.L(x.name), sub: <span className="num" dir="ltr">{x.time}</span> }))}
        onChange={id => setB(p => normalize({ ...p, shiftId: id }))}
      />
      <ChipGroup
        label={t("group")} value={b.groupId} items={groups} hint={ready ? null : t("pickFirst")}
        onChange={id => setB(p => normalize({ ...p, groupId: id }))}
      />
    </>
  );
}

/* 3 · Children */
export function ChildrenStep({ b, t, setB, showErrors, payError }) {
  const rate = discountRate(b.count);
  const setChild = (i, patch) => setB(p => ({ ...p, children: p.children.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  return (
    <>
      <StepHead title={t("s2Title")} sub={t("s2Sub")} />
      <PayAlert t={t} payError={payError} />
      <div className="children-top">
        <ChildStepper
          label={t("numChildren")} value={b.count} min={1} max={maxChildren(b)}
          fewerLabel={t("fewer")} moreLabel={t("more")} hint={t("childHint", { n: seatsFor(b, b.groupId) })}
          onChange={n => setB(p => withCount(p, n))}
        />
        <div className="children-disc">
          {rate
            ? <DiscountBadge percent={rate} label={t("off", { n: rate })} size="lg" />
            : <span className="hint">{t("addSibling")}</span>}
        </div>
      </div>
      <div className="child-list">
        {activeChildren(b).map((c, i) => (
          <div className="child-card" key={i}>
            <h4>{t("child", { n: i + 1 })}</h4>
            <div className="form-row">
              <TextField
                id={`child-${i}-name`} label={t("childName")} value={c.name} autoComplete="off" autoCapitalize="words"
                error={showErrors && !validName(c.name) ? t("errName") : null}
                onChange={v => setChild(i, { name: v })}
              />
              <SelectField
                id={`child-${i}-age`} label={t("age")} value={c.age}
                error={showErrors && !c.age ? t("errAge") : null}
                onChange={v => setChild(i, { age: v })}
              >
                <option value="">{t("chooseAge")}</option>
                {AGES.map(a => <option key={a} value={String(a)}>{t("years", { n: a })}</option>)}
              </SelectField>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

const Pair = ({ term, children }) => <dl><dt>{term}</dt><dd>{children}</dd></dl>;

/* 4 · Discount */
export function DiscountStep({ b, t, prices }) {
  const season = findSeason(b), period = findPeriod(b), shift = findShift(b), group = findGroup(b);
  const pr = priceOf(b, prices);
  return (
    <>
      <StepHead title={t("s3Title")} sub={t("s3Sub")} />
      <div className={"discount-hero" + (pr.rate ? " has-disc" : "")}>
        <div>
          <strong>{pr.rate ? t("youSave", { n: pr.rate }) : t("noDiscTitle")}</strong>
          <span>{pr.rate ? t("discRule") : t("addSibling")}</span>
        </div>
        <DiscountBadge percent={pr.rate} label={t("off", { n: pr.rate })} size="lg" />
      </div>
      <div className="summary">
        <Pair term={t("season")}>{t.L(season.name)}</Pair>
        <Pair term={t("period")}>{t.L(period.name)} · {t.L(period.dates)}</Pair>
        <Pair term={t("shift")}>{t.L(shift.name)} <span className="num" dir="ltr">{shift.time}</span></Pair>
        <Pair term={t("group")}>{t.L(group.name)} · {t("ages", { a: ltr(group.ages) })}</Pair>
      </div>
      <div className="price-box">
        {activeChildren(b).map((c, i) => (
          <div className="price-row" key={i}>
            <span>{c.name.trim() || t("child", { n: i + 1 })}</span>
            <Money amount={pr.unit} lang={t.lang} />
          </div>
        ))}
        {pr.rate > 0 && (
          <div className="price-row">
            <span>{t("discount")} <DiscountBadge percent={pr.rate} label={t("off", { n: pr.rate })} /></span>
            <span className="disc-amount">− <Money amount={pr.disc} lang={t.lang} /></span>
          </div>
        )}
        <div className="price-row price-total"><span>{t("total")}</span><Money amount={pr.total} lang={t.lang} /></div>
      </div>
    </>
  );
}

/* 5 · Pay */
export function PayStep({ b, t, setB, showErrors, payMode, payError, prices }) {
  const test = payMode === "test"; // Tap needs an email; the simulated payment does not
  const pr = priceOf(b, prices);
  const setParent = patch => setB(p => ({ ...p, parent: { ...p.parent, ...patch } }));
  return (
    <>
      <StepHead title={t("s4Title")} sub={t("s4Sub")} />
      <div className="pay-total">
        <div><small>{t("totalToPay")}</small><strong><Money amount={pr.total} lang={t.lang} /></strong></div>
        <DiscountBadge percent={pr.rate} label={t("off", { n: pr.rate })} />
      </div>
      <PayAlert t={t} payError={payError} />
      <div className="demo-banner">
        <span aria-hidden="true">🧪</span>
        <div><strong>{t(test ? "testTitle" : "demoTitle")}</strong>{t(test ? "testBody" : "demoBody")}</div>
      </div>
      <div className="form-grid">
        <TextField
          id="parent-name" label={t("parentName")} value={b.parent.name} autoComplete="name"
          error={showErrors && !validName(b.parent.name) ? t("errName") : null}
          onChange={v => setParent({ name: v })}
        />
        <TextField
          id="parent-phone" label={t("mobile")} value={b.parent.phone} phone hint={t("mobileHint")}
          type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="9XXXXXXX"
          error={showErrors && !validPhone(b.parent.phone) ? t("errPhone") : null}
          onChange={v => setParent({ phone: v.replace(/\D/g, "").slice(0, 8) })}
        />
        {test && (
          <TextField
            id="parent-email" label={t("email")} value={b.parent.email} dir="ltr"
            type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" maxLength={100}
            error={showErrors && !validEmail(b.parent.email) ? t("errEmail") : null}
            onChange={v => setParent({ email: v })}
          />
        )}
      </div>
      <div>
        <span className="field-label" id="pm-label">{t("payMethod")}</span>
        <div className="pay-methods" role="radiogroup" aria-labelledby="pm-label">
          {PAY_METHODS.map(m => (
            <label className="pay-method" key={m.id}>
              <input type="radio" name="pm" value={m.id} checked={b.payMethod === m.id} onChange={() => setB(p => ({ ...p, payMethod: m.id }))} />
              <span className="pm-icon" aria-hidden="true">{m.icon}</span>
              <span className="pm-text"><span className="pm-name">{t.L(m.name)}</span><span className="pm-desc">{t.L(m.desc)}</span></span>
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

/* Back from Tap: waiting for, or unable to get, the real payment status */
export function PaymentCheck({ t, pending }) {
  return (
    <div className="confirm" role="status">
      <h1 className="step-title">{t(pending ? "pendingTitle" : "checkingTitle")}</h1>
      <p className="step-sub">{t(pending ? "pendingBody" : "checkingBody")}</p>
    </div>
  );
}

/* 6 · Confirmation */
export function ConfirmationStep({ b, t, confirmed, onCopy }) {
  const season = findSeason(b), period = findPeriod(b), shift = findShift(b), group = findGroup(b);
  return (
    <div className="confirm" aria-live="polite">
      <span className="sd-icon confirm-icon"><CheckIcon /></span>
      <div>
        <h1 className="step-title">{t(confirmed.refunded ? "refundedTitle" : "doneTitle")}</h1>
        {confirmed.refunded ? <p className="step-sub">{t("refundedSub")}</p> : confirmed.phone && <p className="step-sub">{t("doneSub", { phone: confirmed.phone })}</p>}
      </div>
      <div className="booking-id-row">
        <div className="booking-id"><small>{t("bookingNo")}</small><span>{confirmed.id}</span></div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCopy}>{t("copy")}</button>
      </div>
      <dl className="detail-list">
        <dt>{t("season")}</dt><dd>{t.L(season.name)}</dd>
        <dt>{t("when")}</dt><dd>{t.L(period.name)} · <span className="num" dir="ltr">{shift.time}</span></dd>
        <dt>{t("group")}</dt><dd>{t.L(group.name)}</dd>
        <dt>{t("children")}</dt><dd>{activeChildren(b).map((c, i) => c.name.trim() || t("child", { n: i + 1 })).join(t.lang === "ar" ? "، " : ", ")}</dd>
        {b.parent.name && <><dt>{t("parent")}</dt><dd>{b.parent.name.trim()}</dd></>}
        <dt>{t(confirmed.refunded ? "amountRefunded" : "amountPaid")}</dt>
        <dd><Money amount={confirmed.total} lang={t.lang} /> <DiscountBadge percent={confirmed.rate} label={t("off", { n: confirmed.rate })} /></dd>
      </dl>
    </div>
  );
}
