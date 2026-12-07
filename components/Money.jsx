/* A price: Kuwaiti dinars, three decimals, Montserrat, always left-to-right. */
export default function Money({ amount, lang }) {
  const n = amount.toFixed(3);
  return <span className="num" dir="ltr">{lang === "ar" ? `${n} د.ك` : `${n} KWD`}</span>;
}
