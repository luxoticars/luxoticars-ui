/*
  Story cases shared by Astro stories, Marko stories and the parity test.
  Framework-free: imports no component. Slot bodies are HTML strings (Astro
  `slots` / Marko attr-tag content). `assertCardTree` encodes the
  element-tree contract both renderers must satisfy.
*/

import { cardBadge, cardKicker, cardLocation, cardMeta, cardPrice, cardTitle } from "../src/utils/card.js";
import type { CardPresentationOptions } from "../src/utils/card-presentation.js";
import { seasonOn, SEASONS } from "../src/utils/season.js";

export const presentationControls = {
  variant: { control: "inline-radio", options: ["default", "background", "compact"], description: "Media above, behind, or beside the text." },
  surface: { control: "inline-radio", options: ["default", "glass"], description: "Solid or frosted glass surface." },
  seam: { control: "boolean", description: "Show the gradient edge and top highlight." },
  pattern: { control: "select", options: ["none", "plain", "seasonal", ...SEASONS], description: 'Decorative line art. "seasonal" uses the Malaysian date at render time, with plain lines between festivals. Static and cached pages keep that motif until rebuilt or refreshed.' },
} as const;

export interface CardCase extends CardPresentationOptions {
  href?: string;
  headingLevel?: 2 | 3;
  headingId?: string;
  linkLabel?: string;
  class?: string;
  slots: {
    media?: string;
    badge?: string;
    kicker?: string;
    title: string;
    price: string;
    meta?: string;
    location?: string;
    action?: string;
    extra?: string;
  };
}

export const imageSrc = "./story-assets/ferrari-snow.jpg";
export const listing = {
  id: "ferrari-coupe",
  title: "Ferrari Sports Coupé",
  make: "Ferrari",
  condition: "recon",
  car_type: "coupe",
  mileage_band: "5000-10000",
  price: 450000,
  currency: "MYR",
  location_area: "Bangsar",
  location_state: "W.P. Kuala Lumpur",
};

/** A car for rent: the same listing, with a price per day. */
export const rental = { ...listing, category: "CAR RENTAL", price: 500, price_unit: "day" };

const photo = `<img class="lx-card__image" src="${imageSrc}" alt="" width="1606" height="1161" decoding="async"`;
const slots = {
  media: `${photo} loading="lazy">`,
  kicker: cardKicker(listing),
  title: cardTitle(listing),
  price: cardPrice(listing),
  meta: cardMeta(listing),
  location: `<span>${cardLocation(listing)}</span>`,
};

const rentalSlots = { ...slots, badge: cardBadge(rental) ?? "", price: cardPrice(rental) };

export const cases = {
  Default: { href: "#card-ferrari-coupe", headingId: "card-ferrari-coupe", slots },
  ImageBackground: { href: "#background-ferrari-coupe", headingId: "background-ferrari-coupe", variant: "background", slots },
  NoPhoto: {
    href: "#card-nophoto",
    headingId: "card-nophoto",
    slots: {
      media: '<span class="lx-card__no-photo">Photo unavailable</span>',
      title: slots.title,
      price: slots.price,
    },
  },
  WithKickerMetaLocation: {
    href: "#card-full",
    headingId: "card-full",
    slots,
  },
  WithAction: {
    href: "#card-action",
    headingId: "card-action",
    slots: { ...slots, action: '<button type="button">Save</button>' },
  },
  HeadingLevel3: {
    href: "#card-h3",
    headingLevel: 3,
    headingId: "card-h3",
    slots: { media: slots.media, title: slots.title, price: slots.price },
  },
  PriorityImage: {
    href: "#card-lcp",
    headingId: "card-lcp",
    slots: { media: `${photo} loading="eager" fetchpriority="high">`, title: slots.title, price: slots.price },
  },
  CompactGlass: { href: "#compact-ferrari-coupe", headingId: "compact-ferrari-coupe", variant: "compact", surface: "glass", seam: true, pattern: "raya", slots },
  CompactPromo: {
    variant: "compact",
    surface: "glass",
    seam: true,
    pattern: "raya",
    href: "#first-listing",
    headingId: "first-listing",
    slots: {
      media: "<span>✦</span>",
      kicker: "First listing",
      title: "It's on us",
      price: "Free",
      action: '<button type="button" style="min-height:24px">Hide</button>',
      extra: 'Your first listing is free. <a href="#submit">Submit for review</a>.',
    },
  },
  DefaultGlass: { href: "#glass-ferrari", headingId: "glass-ferrari", surface: "glass", seam: true, pattern: "plain", slots },
  BackgroundSeasonal: { href: "#seasonal-ferrari", headingId: "seasonal-ferrari", variant: "background", surface: "glass", seam: true, pattern: "seasonal", slots },
  Rental: { href: "#rental", headingId: "rental", slots: rentalSlots },
  RentalNoPhoto: {
    href: "#rental-nophoto",
    headingId: "rental-nophoto",
    slots: { ...rentalSlots, media: '<span class="lx-card__no-photo">Photo unavailable</span>' },
  },
  RentalBackground: { href: "#rental-background", headingId: "rental-background", variant: "background", slots: rentalSlots },
  RentalCompact: { href: "#rental-compact", headingId: "rental-compact", variant: "compact", slots: rentalSlots },
} satisfies Record<string, CardCase>;

/** Consumer markup shown in Astro Show code (imports + slots), not a raw args object. */
export const cardSource = (name: keyof typeof cases) => {
  // `satisfies` keeps each case's own keys, so optional fields are not on every
  // member. Read them through the shared case type.
  const c = cases[name] as CardCase;
  const props = [
    c.href && ` href="${c.href}"`,
    c.variant && `\n  variant="${c.variant}"`,
    c.surface && `\n  surface="${c.surface}"`,
    c.seam && "\n  seam",
    c.pattern && `\n  pattern="${c.pattern}"`,
  ].filter(Boolean).join("");
  const extra = c.slots.extra ? `\n  ${c.slots.extra}` : "";
  const level = c.headingLevel === 3 ? "\n  headingLevel={3}" : "";
  const id = c.headingId ? `\n  headingId="${c.headingId}"` : "";
  const media = c.slots.media ? `\n  <Fragment slot="media">${c.slots.media}</Fragment>` : "";
  const badge = c.slots.badge ? `\n  <Fragment slot="badge">${c.slots.badge}</Fragment>` : "";
  const kicker = c.slots.kicker ? `\n  <Fragment slot="kicker">${c.slots.kicker}</Fragment>` : "";
  const meta = c.slots.meta ? `\n  <Fragment slot="meta">${c.slots.meta}</Fragment>` : "";
  const location = c.slots.location
    ? `\n  <Fragment slot="location">${c.slots.location}</Fragment>`
    : "";
  const action = c.slots.action ? `\n  <Fragment slot="action">${c.slots.action}</Fragment>` : "";
  return `---
import Card from "@luxoticars/ui/astro/ui/Card";
---
<Card${props}${id}${level}>${media}${badge}${kicker}
  <Fragment slot="title">${c.slots.title}</Fragment>
  <Fragment slot="price">${c.slots.price}</Fragment>${meta}${location}${action}${extra}
</Card>`;
};

export function assertCardPresentation(article: Element, options: CardPresentationOptions) {
  for (const [modifier, expected] of [
    ["background", options.variant === "background"],
    ["compact", options.variant === "compact"],
    ["glass", options.surface === "glass"],
    ["seam", options.seam === true],
  ] as const) {
    if (article.classList.contains(`lx-card--${modifier}`) !== expected) {
      throw new Error(`Unexpected ${modifier} modifier`);
    }
  }
  const pattern = article.querySelector(":scope > svg.lx-card__pattern");
  const expected = options.pattern === "seasonal" ? seasonOn() ?? "plain" : options.pattern;
  if (!expected || expected === "none") {
    if (pattern) throw new Error("Unexpected pattern");
  } else if (pattern?.getAttribute("data-season") !== expected || pattern.getAttribute("aria-hidden") !== "true" || !pattern.querySelector("path")) {
    throw new Error(`Missing decorative ${expected} pattern`);
  }
}

/** Assert the DOM contract of a shared story case. */
export function assertCardTree(root: ParentNode, name: keyof typeof cases) {
  const c = cases[name] as CardCase;
  const article = root.querySelector("article.lx-card");
  if (!article) throw new Error(`${name}: missing article.lx-card`);
  assertCardPresentation(article, c);
  if (c.headingId) {
    if (article.getAttribute("aria-labelledby") !== c.headingId) {
      throw new Error(`${name}: aria-labelledby`);
    }
  } else if (article.hasAttribute("aria-labelledby")) {
    throw new Error(`${name}: unexpected aria-labelledby`);
  }

  const media = article.querySelector(":scope > .lx-card__media");
  if (!media || media.getAttribute("aria-hidden") !== "true") {
    throw new Error(`${name}: media must be aria-hidden`);
  }
  if (c.slots.media?.includes("lx-card__image")) {
    const img = media.querySelector("img.lx-card__image");
    if (!img) throw new Error(`${name}: missing image`);
    if (name === "PriorityImage") {
      if (img.getAttribute("fetchpriority") !== "high") throw new Error(`${name}: fetchpriority`);
    } else if (img.getAttribute("loading") !== "lazy") {
      throw new Error(`${name}: expected loading=lazy`);
    }
    if (img.getAttribute("alt") !== "") throw new Error(`${name}: decorative alt`);
  }
  if (name === "NoPhoto" && !media.textContent?.includes("Photo unavailable")) {
    throw new Error(`${name}: no-photo placeholder`);
  }

  const body = article.querySelector(":scope > .lx-card__body");
  if (!body) throw new Error(`${name}: missing body`);

  const badge = body.querySelector(".lx-card__badge");
  if ((badge?.textContent?.trim() ?? "") !== (c.slots.badge ?? "")) throw new Error(`${name}: badge`);
  if (badge && badge !== body.firstElementChild) throw new Error(`${name}: badge must be read before the price`);

  const kicker = body.querySelector(".lx-card__kicker");
  if (c.slots.kicker) {
    if (!kicker || kicker.textContent?.trim() !== c.slots.kicker) throw new Error(`${name}: kicker`);
  } else if (kicker) {
    throw new Error(`${name}: unexpected kicker`);
  }

  const h = c.headingLevel === 3 ? "H3" : "H2";
  const title = body.querySelector(".lx-card__title");
  if (!title || title.tagName !== h) throw new Error(`${name}: heading level`);
  if (c.headingId && title.id !== c.headingId) throw new Error(`${name}: heading id`);
  const link = title.querySelector("a.lx-card__link");
  if ((link?.getAttribute("href") ?? undefined) !== c.href) throw new Error(`${name}: href`);
  if (title.textContent?.trim() !== c.slots.title) throw new Error(`${name}: title text`);
  if (c.linkLabel && link?.getAttribute("aria-label") !== c.linkLabel) throw new Error(`${name}: linkLabel`);

  const price = body.querySelector(".lx-card__price");
  if (!price || price.textContent?.trim() !== c.slots.price) throw new Error(`${name}: price`);

  const meta = body.querySelector(".lx-card__meta");
  if (c.slots.meta) {
    if (!meta || meta.textContent?.trim() !== c.slots.meta) throw new Error(`${name}: meta`);
  } else if (meta) {
    throw new Error(`${name}: unexpected meta`);
  }

  const location = body.querySelector(".lx-card__location");
  if (c.slots.location) {
    if (!location) throw new Error(`${name}: location`);
  } else if (location) {
    throw new Error(`${name}: unexpected location`);
  }

  const action = article.querySelector(":scope > .lx-card__action");
  if (c.slots.action) {
    if (!action) throw new Error(`${name}: action`);
    if (name === "CompactPromo" && (action.querySelector("button")?.getBoundingClientRect().height ?? 0) < 24) {
      throw new Error(`${name}: Hide target must be at least 24px tall`);
    }
  } else if (action) {
    throw new Error(`${name}: unexpected action`);
  }

  const extra = article.querySelector(":scope > .lx-card__extra");
  if (Boolean(extra) !== Boolean(c.slots.extra)) throw new Error(`${name}: extra content`);
  if (extra && (extra.previousElementSibling !== (action ?? body) || !extra.querySelector('a[href="#submit"]'))) {
    throw new Error(`${name}: expected extra content below the head with a usable link`);
  }

  if (article.querySelectorAll("a.lx-card__link").length !== Number(Boolean(c.href))) {
    throw new Error(`${name}: expected exactly one stretched link`);
  }
  if (name === "WithAction") {
    if (article.querySelectorAll("a").length !== 1) throw new Error(`${name}: action must not add a second link`);
    if (!action?.querySelector("button")) throw new Error(`${name}: action button`);
  }
}

/** Assert the loading state: hidden from screen readers, nothing to focus, and as tall as the real card's lines. */
export function assertCardSkeleton(root: ParentNode, options: CardPresentationOptions = {}) {
  const card = root.querySelector(".lx-card--loading");
  if (!card) throw new Error("Missing loading card");
  assertCardPresentation(card, options);
  if (card.getAttribute("aria-hidden") !== "true") throw new Error("A loading card must be aria-hidden");
  if (card.textContent?.trim()) throw new Error("A loading card must have no text");
  if (card.querySelector("a, button, [id]")) throw new Error("A loading card must have no links, buttons or ids");
}
