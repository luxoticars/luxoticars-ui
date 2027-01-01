/** The listing fields a card reads, named as in luxoticars-vi's search feed. */
export interface CardFields {
  id: string;
  title: string;
  /** `"CAR RENTAL"` marks a car for rent. Anything else, or nothing, is for sale. */
  category?: string | null;
  make?: string | null;
  year?: number | null;
  condition?: string | null;
  car_type?: string | null;
  mileage_band?: string | null;
  price?: number | null;
  /** What a rental's price is charged per: `hour`, `day`, `week` or `month`. */
  price_unit?: string | null;
  currency?: string | null;
  location_area?: string | null;
  location_state?: string | null;
}

/** "2021 · Land Rover": the line above the title. Empty when neither is known. */
export declare function cardKicker(listing: CardFields): string;
/** The title without its leading year and make. Never empty: a blank title reads "Untitled listing". */
export declare function cardTitle(listing: CardFields): string;
/** As luxoticars-vi shows it: "5000-10000" → "5,001 – 10,000 km", "200000+" → "200,000+ km"; anything else is `null`. */
export declare function mileageLabel(band: string | null | undefined): string | null;
/** "Recon · SUV · 5,001 – 10,000 km". Empty when none is known. */
export declare function cardMeta(listing: CardFields): string;
/** "For rent" on a rental, otherwise `null`. */
export declare function cardBadge(listing: CardFields): string | null;
/** "MYR 450,000", "MYR 500 per day" for a rental, or "Price on request". */
export declare function cardPrice(listing: CardFields): string;
/** "Bangsar, W.P. Kuala Lumpur", or "Location not provided". */
export declare function cardLocation(listing: CardFields): string;
