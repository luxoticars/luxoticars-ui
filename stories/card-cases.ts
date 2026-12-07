/*
  Story cases shared by Astro stories, Marko stories and the parity test.
  Framework-free: imports no component. Slot bodies are HTML strings (Astro
  `slots` / Marko attr-tag content). `assertCardTree` encodes the
  element-tree contract both renderers must satisfy.
*/

import { cardKicker, cardLocation, cardMeta, cardPrice, cardTitle } from "../src/utils/card.js";

export interface CardCase {
  variant?: "default" | "background";
  href: string;
  headingLevel?: 2 | 3;
  headingId?: string;
  linkLabel?: string;
  class?: string;
  slots: {
    media?: string;
    kicker?: string;
    title: string;
    price: string;
    meta?: string;
    location?: string;
    action?: string;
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

const photo = `<img class="lx-card__image" src="${imageSrc}" alt="" width="1606" height="1161" decoding="async"`;
const slots = {
  media: `${photo} loading="lazy">`,
  kicker: cardKicker(listing),
  title: cardTitle(listing),
  price: cardPrice(listing),
  meta: cardMeta(listing),
  location: `<span>${cardLocation(listing)}</span>`,
};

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
} satisfies Record<string, CardCase>;

/** Consumer markup shown in Astro Show code (imports + slots), not a raw args object. */
export const cardSource = (name: keyof typeof cases) => {
  // `satisfies` keeps each case's own keys, so optional fields are not on every
  // member. Read them through the shared case type.
  const c = cases[name] as CardCase;
  const variant = c.variant ? `\n  variant="${c.variant}"` : "";
  const level = c.headingLevel === 3 ? "\n  headingLevel={3}" : "";
  const id = c.headingId ? `\n  headingId="${c.headingId}"` : "";
  const media = c.slots.media ? `\n  <Fragment slot="media">${c.slots.media}</Fragment>` : "";
  const kicker = c.slots.kicker ? `\n  <Fragment slot="kicker">${c.slots.kicker}</Fragment>` : "";
  const meta = c.slots.meta ? `\n  <Fragment slot="meta">${c.slots.meta}</Fragment>` : "";
  const location = c.slots.location
    ? `\n  <Fragment slot="location">${c.slots.location}</Fragment>`
    : "";
  const action = c.slots.action ? `\n  <Fragment slot="action">${c.slots.action}</Fragment>` : "";
  return `---
import Card from "@luxoticars/ui/astro/ui/Card";
---
<Card href="${c.href}"${id}${level}${variant}>${media}${kicker}
  <Fragment slot="title">${c.slots.title}</Fragment>
  <Fragment slot="price">${c.slots.price}</Fragment>${meta}${location}${action}
</Card>`;
};

/**
 * Assert the card element tree for a shared case. Used by Astro and
 * Marko story `play` functions and by the parity test.
 */
export function assertCardTree(root: ParentNode, name: keyof typeof cases) {
  const c = cases[name] as CardCase;
  const article = root.querySelector("article.lx-card");
  if (!article) throw new Error(`${name}: missing article.lx-card`);
  if (article.classList.contains("lx-card--background") !== (c.variant === "background")) {
    throw new Error(`${name}: background modifier`);
  }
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
  if (!link || link.getAttribute("href") !== c.href) throw new Error(`${name}: href`);
  if (link.textContent?.trim() !== c.slots.title) throw new Error(`${name}: title text`);
  if (c.linkLabel) {
    if (link.getAttribute("aria-label") !== c.linkLabel) throw new Error(`${name}: linkLabel`);
  }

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
  } else if (action) {
    throw new Error(`${name}: unexpected action`);
  }

  if (article.querySelectorAll("a.lx-card__link").length !== 1) {
    throw new Error(`${name}: expected exactly one stretched link`);
  }
  if (name === "WithAction") {
    if (article.querySelectorAll("a").length !== 1) throw new Error(`${name}: action must not add a second link`);
    if (!action?.querySelector("button")) throw new Error(`${name}: action button`);
  }
}
