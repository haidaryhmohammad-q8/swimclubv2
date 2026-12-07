/* DiscountBadge — green pill ("10% off"). Renders nothing when there is no discount. */
export default function DiscountBadge({ percent, label, size }) {
  if (!percent) return null;
  return <span className={"discount-badge" + (size === "lg" ? " discount-badge-lg" : "")}>{label}</span>;
}
