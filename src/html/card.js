import { escapeHtml } from "./utils.js";
import { cardPresentation } from "../utils/card-presentation.js";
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
  surface,
  seam,
  pattern,
  flagSrc,
  headingLevel = 2,
  idPrefix = "card",
}) => {
  const id = `${idPrefix}-${listing.id}`;
  const kicker = cardKicker(listing);
  const meta = cardMeta(listing);
  const h = headingLevel === 3 ? "h3" : "h2";
  const { className, motif } = cardPresentation({ variant, surface, seam, pattern });
  const media = imageSrc
    ? `<img class="lx-card__image" src="${escapeHtml(imageSrc)}" alt="" loading="lazy" decoding="async" width="640" height="480" referrerpolicy="no-referrer">`
    : variant === "compact" ? "" : `<span class="lx-card__no-photo">Photo unavailable</span>`;
  // Decorative: the state is named in the text beside it.
  const flag = flagSrc
    ? `<img class="lx-card__flag" src="${escapeHtml(flagSrc)}" alt="" width="24" height="12" loading="lazy" decoding="async">`
    : "";
  const svg = motif ? `<svg class="lx-card__pattern" data-season="${motif.name}" aria-hidden="true" viewBox="0 0 320 240" preserveAspectRatio="xMaxYMid slice" fill="none" stroke="currentColor">${[
    ...motif.stroke.map((d) => `<path d="${d}"></path>`),
    ...motif.fill.map((d) => `<path d="${d}" fill="currentColor" stroke="none"></path>`),
  ].join("")}</svg>` : "";
  return `<article class="${className}" aria-labelledby="${escapeHtml(id)}">${media ? `
  <div class="lx-card__media" aria-hidden="true">${media}</div>` : ""}${svg ? `
  ${svg}` : ""}
  <div class="lx-card__body">${kicker ? `
    <p class="lx-card__kicker">${escapeHtml(kicker)}</p>` : ""}
    <${h} class="lx-card__title" id="${escapeHtml(id)}">${href ? `<a class="lx-card__link" href="${escapeHtml(href)}" aria-label="${escapeHtml(listing.title.trim() || cardTitle(listing))}">${escapeHtml(cardTitle(listing))}</a>` : escapeHtml(cardTitle(listing))}</${h}>
    <p class="lx-card__price">${escapeHtml(cardPrice(listing))}</p>${meta ? `
    <p class="lx-card__meta">${escapeHtml(meta)}</p>` : ""}
    <p class="lx-card__location">${flag}<span>${escapeHtml(cardLocation(listing))}</span></p>
  </div>
</article>`;
};
