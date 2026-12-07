import { escapeHtml } from "./utils.js";
import { cardKicker, cardLocation, cardMeta, cardPrice, cardTitle } from "../utils/card.js";

/*
  One listing as a card. The title link is stretched over the whole card
  (styles/card.css), so the photo, the price and the text all open
  the listing while the card keeps one link and one name for a screen reader.
  The caller loads the stylesheet:

      import "@luxoticars/ui/styles/card.css";
*/
export const createCard = ({
  listing,
  href,
  imageSrc,
  variant,
  flagSrc,
  headingLevel = 2,
  idPrefix = "card",
}) => {
  const id = `${idPrefix}-${listing.id}`;
  const kicker = cardKicker(listing);
  const meta = cardMeta(listing);
  const h = headingLevel === 3 ? "h3" : "h2";
  const media = imageSrc
    ? `<img class="lx-card__image" src="${escapeHtml(imageSrc)}" alt="" loading="lazy" decoding="async" width="640" height="480" referrerpolicy="no-referrer">`
    : `<span class="lx-card__no-photo">Photo unavailable</span>`;
  // Decorative: the state is named in the text beside it.
  const flag = flagSrc
    ? `<img class="lx-card__flag" src="${escapeHtml(flagSrc)}" alt="" width="24" height="12" loading="lazy" decoding="async">`
    : "";
  return `<article class="lx-card${variant === "background" ? " lx-card--background" : ""}" aria-labelledby="${escapeHtml(id)}">
  <div class="lx-card__media" aria-hidden="true">${media}</div>
  <div class="lx-card__body">${kicker ? `
    <p class="lx-card__kicker">${escapeHtml(kicker)}</p>` : ""}
    <${h} class="lx-card__title" id="${escapeHtml(id)}">${href ? `<a class="lx-card__link" href="${escapeHtml(href)}" aria-label="${escapeHtml(listing.title.trim() || cardTitle(listing))}">${escapeHtml(cardTitle(listing))}</a>` : escapeHtml(cardTitle(listing))}</${h}>
    <p class="lx-card__price">${escapeHtml(cardPrice(listing))}</p>${meta ? `
    <p class="lx-card__meta">${escapeHtml(meta)}</p>` : ""}
    <p class="lx-card__location">${flag}<span>${escapeHtml(cardLocation(listing))}</span></p>
  </div>
</article>`;
};
