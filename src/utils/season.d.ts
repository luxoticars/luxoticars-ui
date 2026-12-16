export declare const SEASONS: readonly ["christmas", "cny", "ramadan", "raya", "labour", "mothers", "merdeka", "deepavali"];
/** A festival with a card pattern. */
export type Season = (typeof SEASONS)[number];

/**
 * Festivals whose date moves, by year (YYYY-MM-DD, Malaysia). Ramadan and Raya
 * are the expected dates and can still move a day with the moon sighting. A
 * year that is missing only shows the plain pattern for these four festivals.
 */
export declare const MOVING_DATES: Record<number, Record<"cny" | "ramadan" | "raya" | "deepavali", string>>;

/**
 * The festival whose week contains `now` (Malaysia time), or `null`. Each
 * festival shows for one week, from two days before its day. Where two weeks
 * overlap, the festival whose day is nearer wins, and on a tie the one still
 * to come.
 */
export declare function seasonOn(now?: Date): Season | null;

export declare function isSeason(value: unknown): value is Season;
