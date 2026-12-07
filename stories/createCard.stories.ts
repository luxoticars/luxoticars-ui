import { createCard } from "../src/html/card";
import type { CardOptions } from "../src/html/card";
/*
  The builder ships markup only, so the story loads the stylesheet the way a
  consumer would (`@luxoticars/ui/styles/card.css`).
*/
import "../src/styles/card.css";

import { assertCardTree, cases, imageSrc, listing } from "./card-cases";

/**
 * One listing as a card, the same on the home page and in the search results.
 * The whole card is one link, named by the listing's full title.
 */
export default {
  title: "HTML/createCard",
  tags: ["autodocs"],
  render: (args: CardOptions) => {
    const host = document.createElement("div");
    host.style.cssText = "max-width:18rem;padding:2rem";
    host.innerHTML = createCard(args);
    return host;
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "background"] },
    listing: { control: "object" },
    href: { control: "text" },
    imageSrc: { control: "text" },
    headingLevel: { control: "inline-radio", options: [2, 3] },
    idPrefix: { control: "text" },
  },
};

export const Default = {
  args: { listing, imageSrc, href: cases.Default.href },
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => assertCardTree(canvasElement, "Default"),
};

export const ImageBackground = {
  args: { listing, imageSrc, href: cases.ImageBackground.href, idPrefix: "background", variant: "background" },
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => assertCardTree(canvasElement, "ImageBackground"),
};

/** No photo given: the card says so instead of showing a broken image. */
export const WithoutPhoto = { args: { listing, idPrefix: "without-photo", href: "#without-photo-ferrari-coupe" } };

/** No price, no year or make, no condition: the readable fallbacks. */
export const SparseListing = {
  args: { listing: { id: "x1", title: "Porsche 911 GT3", price: null }, href: "#card-x1" },
};
