import { createCard } from "../src/html/card";
import type { CardOptions } from "../src/html/card";
/*
  The builder ships markup only, so the story loads the stylesheet the way a
  consumer would (`@luxoticars/ui/styles/card.css`).
*/
import "../src/styles/card.css";

import { assertCardPresentation, assertCardTree, type CardCase, cases, imageSrc, listing, presentationControls } from "./card-cases";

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
    ...presentationControls,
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

const cosmeticStory = (name: "CompactGlass" | "DefaultGlass" | "BackgroundSeasonal") => {
  const { variant, surface, seam, pattern, href }: CardCase = cases[name];
  const args = { listing, imageSrc, variant, surface, seam, pattern, href, idPrefix: variant === "compact" ? "compact" : name };
  return {
    args,
    play: ({ canvasElement }: { canvasElement: HTMLElement }) => {
      if (name === "CompactGlass") return assertCardTree(canvasElement, name);
      const article = canvasElement.querySelector("article.lx-card");
      if (!article) throw new Error("Missing card");
      assertCardPresentation(article, args);
    },
  };
};

export const CompactGlass = cosmeticStory("CompactGlass");
export const DefaultGlass = cosmeticStory("DefaultGlass");
export const BackgroundSeasonal = cosmeticStory("BackgroundSeasonal");
