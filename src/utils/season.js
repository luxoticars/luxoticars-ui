/**
 * Which festival, if any, the seasonal card pattern shows. Each festival
 * shows for one week, from two days before its day (Malaysia time).
 */
export const SEASONS = ["christmas", "cny", "ramadan", "raya", "labour", "mothers", "merdeka", "deepavali"];

/**
 * Festivals whose date moves, by year (YYYY-MM-DD, Malaysia). Source: the
 * gazetted national holidays on publicholidays.com.my. Ramadan and Raya are
 * the expected dates and can still move a day with the moon sighting.
 * Add the next year here every year. A year that is
 * missing only shows the plain pattern for these four festivals.
 */
export const MOVING_DATES = {
  2026: { cny: "2026-02-17", ramadan: "2026-02-19", raya: "2026-03-21", deepavali: "2026-11-08" },
  2027: { cny: "2027-02-06", ramadan: "2027-02-08", raya: "2027-03-10", deepavali: "2027-10-28" },
  2028: { cny: "2028-01-26", ramadan: "2028-01-28", raya: "2028-02-27", deepavali: "2028-10-17" },
};

const DAY_MS = 24 * 60 * 60 * 1000;
const dayNumber = (ymd) => Date.parse(`${ymd}T00:00:00Z`) / DAY_MS;

/** Malaysia's second Sunday of May. */
function mothersDay(year) {
  const firstWeekday = new Date(Date.UTC(year, 4, 1)).getUTCDay();
  const day = 1 + ((7 - firstWeekday) % 7) + 7;
  return `${year}-05-${String(day).padStart(2, "0")}`;
}

function festivalDays(year) {
  const fixed = [
    ["labour", `${year}-05-01`],
    ["mothers", mothersDay(year)],
    ["merdeka", `${year}-08-31`],
    ["christmas", `${year}-12-25`],
  ];
  const moving = Object.entries(MOVING_DATES[year] ?? {});
  return [...fixed, ...moving];
}

/**
 * The festival whose week contains `now`, or null. Where two weeks overlap
 * (Chinese New Year and Ramadan often do), the festival whose day is nearer
 * wins, and on a tie the one still to come.
 */
export function seasonOn(now = new Date()) {
  const today = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kuala_Lumpur" });
  const day = dayNumber(today);
  const year = Number(today.slice(0, 4));

  let best = null;
  for (const [season, date] of festivalDays(year)) {
    const offset = day - dayNumber(date);
    if (offset < -2 || offset > 4) continue;
    const candidate = { season, distance: Math.abs(offset), upcoming: offset <= 0 };
    if (!best || candidate.distance < best.distance || (candidate.distance === best.distance && candidate.upcoming)) {
      best = candidate;
    }
  }
  return best?.season ?? null;
}

export function isSeason(value) {
  return SEASONS.includes(value);
}
