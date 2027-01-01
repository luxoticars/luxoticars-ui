import type { CardFields } from "../utils/card";
import type { CardPresentationOptions } from "../utils/card-presentation.js";

export type { CardFields };

export interface CardOptions extends CardPresentationOptions {
  listing: CardFields;
  /** Where the card links. Omit for a plain-text title. */
  href?: string;
  /** The cover photo. When omitted, compact cards skip the tile; others show "Photo unavailable". */
  imageSrc?: string | null;
  /** A state flag shown before the location. Decorative. */
  flagSrc?: string | null;
  /** The title's heading level: 2 on a page of results, 3 inside a titled section. @default 2 */
  headingLevel?: 2 | 3;
  /**
   * Starts the title's element id (`{idPrefix}-{listing id}`), which names the
   * card. Give each row its own when one listing can show twice on a page.
   * @default "card"
   */
  idPrefix?: string;
}

/**
 * Returns one listing card as an HTML string: photo, year and make, short
 * title, price, condition/body/mileage and location. The whole card is one
 * link. Styled by `@luxoticars/ui/styles/card.css`, which the caller
 * loads. Every value is HTML-escaped on the way into the markup.
 */
export declare function createCard(options: CardOptions): string;

/**
 * Returns the loading state of a card: the same box and line heights, with grey
 * bars for the photo and text. Pass the `variant`, `surface` and `seam` the
 * loaded cards use. It is `aria-hidden`, so set `aria-busy="true"` on the list
 * that holds it and say that it is loading in text.
 */
export declare function createCardSkeleton(options?: Pick<CardPresentationOptions, "variant" | "surface" | "seam">): string;
