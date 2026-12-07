/**
 * Shared guards for Card / <lx-card>. Both renderers call this
 * before printing markup so an empty href, missing title or price fails the same way.
 *
 * @param {{ href?: string, titleText?: string, priceText?: string }} input
 */
export function assertCardSlots({ href, titleText, priceText }) {
  if (href !== undefined && (typeof href !== "string" || href.trim() === "")) {
    throw new Error("Card: `href` must not be empty when set.");
  }
  if (typeof titleText !== "string" || titleText.trim() === "") {
    throw new Error("Card: `title` slot is required and must not be empty.");
  }
  if (typeof priceText !== "string" || priceText.trim() === "") {
    throw new Error("Card: `price` slot is required and must not be empty.");
  }
}
