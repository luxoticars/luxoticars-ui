import { test } from "node:test";
import assert from "node:assert/strict";
import { cardBadge, cardKicker, cardLocation, cardMeta, cardPrice, cardTitle, mileageLabel } from "../src/utils/card.js";
import { createCard, createCardSkeleton } from "../src/html/card.js";

/* One set of rules for every listing card, so a car reads the same on the
   home page and in the search results. */

const listing = (over = {}) => ({
  id: "abc123",
  title: "2021 Land Rover Range Rover Vogue P400 SE",
  make: "Land Rover",
  year: 2021,
  condition: "recon",
  car_type: "suv",
  mileage_band: "5000-10000",
  price: 450000,
  currency: "MYR",
  location_area: "Bangsar",
  location_state: "W.P. Kuala Lumpur",
  ...over,
});

test("the kicker is the year and make, and copes with either missing", () => {
  assert.equal(cardKicker(listing()), "2021 · Land Rover");
  assert.equal(cardKicker(listing({ year: null })), "Land Rover");
  assert.equal(cardKicker(listing({ year: null, make: null })), "");
});

test("the title drops the leading year and make the kicker already shows", () => {
  assert.equal(cardTitle(listing()), "Range Rover Vogue P400 SE");
  assert.equal(cardTitle(listing({ title: "2024 Mercedes Benz G63 Pullman", make: "Mercedes-Benz", year: 2024 })), "G63 Pullman");
  assert.equal(cardTitle(listing({ title: "Bmw M4 COUPE COMPETITION", make: "BMW" })), "M4 COUPE COMPETITION");
});

test("only the listing's own year is dropped, so the year never vanishes and model numbers stay", () => {
  assert.equal(cardTitle(listing({ title: "2021 Land Rover Range Rover", year: null })), "2021 Land Rover Range Rover");
  assert.equal(cardTitle(listing({ title: "3008 GT Line", make: "Peugeot", year: 2021 })), "3008 GT Line");
});

test("the title is never empty", () => {
  assert.equal(cardTitle(listing({ title: "2020 Ferrari", make: "Ferrari", year: 2020 })), "Ferrari");
  assert.equal(cardTitle(listing({ title: "Porsche 911 GT3", make: null })), "Porsche 911 GT3");
  assert.equal(cardTitle(listing({ title: "   " })), "Untitled listing");
});

test("mileage bands read as on the listing page, and bad tokens are dropped", () => {
  assert.equal(mileageLabel("5000-10000"), "5,001 – 10,000 km");
  assert.equal(mileageLabel("0-5000"), "0 – 5,000 km");
  assert.equal(mileageLabel("200000+"), "200,000+ km");
  assert.equal(mileageLabel("10000-5000"), null);
  assert.equal(mileageLabel(null), null);
  assert.equal(mileageLabel("lots"), null);
});

test("the meta line labels condition and body type; only MPV and SUV are initialisms", () => {
  assert.equal(cardMeta(listing()), "Recon · SUV · 5,001 – 10,000 km");
  assert.equal(cardMeta(listing({ car_type: "coupe", mileage_band: null })), "Recon · Coupe");
  assert.equal(cardMeta(listing({ condition: "new", car_type: "mpv", mileage_band: null })), "New · MPV");
  assert.equal(cardMeta(listing({ condition: "used", car_type: "van", mileage_band: null })), "Used · Van");
  assert.equal(cardMeta(listing({ condition: null, car_type: null, mileage_band: null })), "");
});

test("price and location have readable fallbacks", () => {
  assert.equal(cardPrice(listing()), "MYR 450,000");
  assert.equal(cardPrice(listing({ price: null })), "Price on request");
  assert.equal(cardPrice(listing({ price: 0 })), "Price on request");
  assert.equal(cardPrice(listing({ currency: "" })), "Currency unspecified 450,000");
  assert.equal(cardLocation(listing()), "Bangsar, W.P. Kuala Lumpur");
  assert.equal(cardLocation(listing({ location_area: null, location_state: null })), "Location not provided");
});

const rental = (over = {}) => listing({ category: "CAR RENTAL", price: 500, price_unit: "day", ...over });

test("a rental's price always says what it is per", () => {
  for (const unit of ["hour", "day", "week", "month"]) {
    assert.equal(cardPrice(rental({ price_unit: unit })), `MYR 500 per ${unit}`);
  }
});

test("a rental without a known unit, or a unit on a car for sale, never shows a number", () => {
  for (const unit of [null, undefined, "", "year", "Day", "constructor"]) {
    assert.equal(cardPrice(rental({ price_unit: unit })), "Price on request", String(unit));
  }
  assert.equal(cardPrice(rental({ price: null })), "Price on request");
  assert.equal(cardPrice(listing({ price_unit: "day" })), "Price on request");
});

test("only a rental has the For rent badge, outside the hidden photo and before the price", () => {
  assert.equal(cardBadge(listing()), null);
  assert.equal(cardBadge(listing({ category: "CARS" })), null);
  assert.doesNotMatch(createCard({ listing: listing({ category: "CARS" }) }), /lx-card__badge/);
  const html = createCard({ listing: rental(), imageSrc: "/c" });
  assert.match(html, /<div class="lx-card__media" aria-hidden="true"><img [^>]+><\/div>\s*<div class="lx-card__body">\s*<p class="lx-card__badge">For rent<\/p>/);
  assert.match(html, /<p class="lx-card__price">MYR 500 per day<\/p>/);
});

test("a card for sale is the same whether or not the feed sends the new fields", () => {
  const before = createCard({ listing: listing(), href: "/m/abc123/" });
  assert.equal(createCard({ listing: listing({ category: "CARS", price_unit: null }), href: "/m/abc123/" }), before);
});

test("the loading card is hidden, holds no text or links, and keeps the layout asked for", () => {
  const html = createCardSkeleton();
  assert.match(html, /^<div class="lx-card lx-card--loading" aria-hidden="true">/);
  assert.equal(html.replace(/<[^>]+>|&nbsp;|\s/g, ""), "");
  assert.doesNotMatch(html, /<a |<button| id=/);
  assert.match(createCardSkeleton({ variant: "compact", surface: "glass", seam: true }), /class="lx-card lx-card--compact lx-card--glass lx-card--seam lx-card--loading"/);
});

test("the card is one link named by the full title, under the heading level asked for", () => {
  const html = createCard({ listing: listing(), imageSrc: "/m/abc123/cover/", headingLevel: 3, href: "/m/abc123/" });
  assert.match(html, /<h3 class="lx-card__title" id="card-abc123"><a class="lx-card__link" href="\/m\/abc123\/" aria-label="2021 Land Rover Range Rover Vogue P400 SE">Range Rover Vogue P400 SE<\/a><\/h3>/);
  assert.match(html, /aria-labelledby="card-abc123"/);
  assert.equal(html.match(/<a /g).length, 1);
  assert.match(html, /<img class="lx-card__image" src="\/m\/abc123\/cover\/"/);
});

test("no photo, no kicker, no meta: placeholders and no empty lines", () => {
  const html = createCard({ listing: listing({ year: null, make: null, condition: null, car_type: null, mileage_band: null }) });
  assert.match(html, /Photo unavailable/);
  assert.doesNotMatch(html, /lx-card__kicker|lx-card__meta/);
  assert.match(html, /<h2 /);
});

test("a row can give its own id prefix, so a listing shown twice has no duplicate ids", () => {
  const html = createCard({ listing: listing(), idPrefix: "just-listed" });
  assert.match(html, /aria-labelledby="just-listed-abc123"/);
  assert.match(html, /id="just-listed-abc123"/);
});

test("a blank title still gives the link a name", () => {
  assert.match(createCard({ listing: listing({ title: " " }), href: "/m/abc123/" }), /aria-label="Untitled listing">Untitled listing</);
});

test("without href the title is plain text, no link", () => {
  const html = createCard({ listing: listing() });
  assert.doesNotMatch(html, /<a /);
  assert.match(html, /<h2 class="lx-card__title" id="card-abc123">Range Rover Vogue P400 SE<\/h2>/);
});

test("the full-bleed image layout is opt-in", () => {
  assert.doesNotMatch(createCard({ listing: listing() }), /lx-card--background/);
  assert.match(createCard({ listing: listing(), variant: "background" }), /class="lx-card lx-card--background"/);
});

test("compact, glass and seam can be combined without changing the title link", () => {
  const html = createCard({ listing: listing(), variant: "compact", surface: "glass", seam: true, href: "/m/abc/" });
  assert.match(html, /class="lx-card lx-card--compact lx-card--glass lx-card--seam"/);
  assert.match(html, /class="lx-card__link" href="\/m\/abc\/"/);
  assert.doesNotMatch(html, /lx-card__media|lx-card__pattern/);
});

test("patterns apply independently of layout and surface", () => {
  const options = { listing: listing(), variant: "background" };
  assert.doesNotMatch(createCard(options), /lx-card--glass|lx-card--seam|lx-card__pattern/);
  assert.doesNotMatch(createCard({ ...options, pattern: "none" }), /lx-card__pattern/);
  assert.match(createCard({ ...options, pattern: "plain" }), /data-season="plain" aria-hidden="true"/);
  assert.match(createCard({ ...options, pattern: "raya" }), /data-season="raya" aria-hidden="true"/);
});

test("the seasonal pattern uses the date in Malaysia, with plain lines between festivals", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-22T16:30:00Z") });
  const options = { listing: listing(), pattern: "seasonal" };
  assert.match(createCard(options), /data-season="christmas"/);
  t.mock.timers.setTime(new Date("2026-12-22T15:30:00Z").getTime());
  assert.match(createCard(options), /data-season="plain"/);
});

test("every value is escaped", () => {
  const html = createCard({ listing: listing({ id: 'x"><b>', title: "<script>alert(1)</script>" }), href: '/m/"x' });
  assert.doesNotMatch(html, /<script>|<b>|href="\/m\/"x"/);
});
