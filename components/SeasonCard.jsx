import Money from "./Money";
import { CheckIcon } from "./icons";

/* SeasonCard — a selectable season tile: illustration, name, dates, short line and price per child. */
export default function SeasonCard({ name, dates, blurb, price, perChild, image, tag, lang, selected, onSelect }) {
  return (
    <button type="button" className="season-card" aria-pressed={!!selected} onClick={onSelect}>
      <span className="about-img"><img src={image} alt="" /></span>
      <span className="season-body">
        {tag && <span className="season-tag">{tag}</span>}
        <span className="season-name">{name}</span>
        <span className="season-dates">{dates}</span>
        <span className="season-blurb">{blurb}</span>
        <span className="season-price"><Money amount={price} lang={lang} /> <small>{perChild}</small></span>
      </span>
      <span className="season-check"><CheckIcon /></span>
    </button>
  );
}
