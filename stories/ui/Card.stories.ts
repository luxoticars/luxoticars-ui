import Card from "../../src/astro/ui/Card.astro";
import {
  assertCardTree,
  cases,
  cardSource,
  presentationControls,
  type CardCase,
} from "../card-cases";
import "../../src/styles/card.css";

const toArgs = (c: CardCase) => ({
  href: c.href,
  variant: c.variant,
  surface: c.surface,
  seam: c.seam,
  pattern: c.pattern,
  headingLevel: c.headingLevel,
  headingId: c.headingId,
  linkLabel: c.linkLabel,
  class: c.class,
  slots: {
    ...(c.slots.media ? { media: c.slots.media } : {}),
    ...(c.slots.badge ? { badge: c.slots.badge } : {}),
    ...(c.slots.kicker ? { kicker: c.slots.kicker } : {}),
    title: c.slots.title,
    price: c.slots.price,
    ...(c.slots.meta ? { meta: c.slots.meta } : {}),
    ...(c.slots.location ? { location: c.slots.location } : {}),
    ...(c.slots.action ? { action: c.slots.action } : {}),
    ...(c.slots.extra ? { default: c.slots.extra } : {}),
  },
});

const play =
  (name: keyof typeof cases) =>
  async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    assertCardTree(canvasElement, name);
  };

/**
 * Slotted listing card for Astro. Callers put progressive images in `media`
 * (`loading="lazy"` by default; the first visible / LCP card may use
 * `fetchpriority="high"` and eager loading).
 */
export default {
  title: "Components/Card",
  component: Card,
  tags: ["autodocs"],
  argTypes: {
    ...presentationControls,
    slots: { table: { disable: true } },
  },
};

export const Default = {
  args: toArgs(cases.Default),
  play: play("Default"),
  parameters: { docs: { source: { language: "astro", code: cardSource("Default") } } },
};
export const ImageBackground = {
  args: toArgs(cases.ImageBackground),
  play: play("ImageBackground"),
  parameters: { docs: { source: { language: "astro", code: cardSource("ImageBackground") } } },
};
export const NoPhoto = {
  args: toArgs(cases.NoPhoto),
  play: play("NoPhoto"),
  parameters: { docs: { source: { language: "astro", code: cardSource("NoPhoto") } } },
};
export const WithKickerMetaLocation = {
  args: toArgs(cases.WithKickerMetaLocation),
  play: play("WithKickerMetaLocation"),
  parameters: {
    docs: { source: { language: "astro", code: cardSource("WithKickerMetaLocation") } },
  },
};
export const WithAction = {
  args: toArgs(cases.WithAction),
  play: play("WithAction"),
  parameters: { docs: { source: { language: "astro", code: cardSource("WithAction") } } },
};
export const HeadingLevel3 = {
  args: toArgs(cases.HeadingLevel3),
  play: play("HeadingLevel3"),
  parameters: { docs: { source: { language: "astro", code: cardSource("HeadingLevel3") } } },
};
export const PriorityImage = {
  args: toArgs(cases.PriorityImage),
  play: play("PriorityImage"),
  parameters: { docs: { source: { language: "astro", code: cardSource("PriorityImage") } } },
};

const cosmeticStory = (name: keyof typeof cases) => ({
  args: toArgs(cases[name]),
  play: play(name),
  parameters: { docs: { source: { language: "astro", code: cardSource(name) } } },
});

export const CompactGlass = cosmeticStory("CompactGlass");
/** A compact head with decorative media, an action, and extra content in the default slot. Set `--lx-card-accent` to tint the tile. */
export const CompactPromo = cosmeticStory("CompactPromo");
export const DefaultGlass = cosmeticStory("DefaultGlass");
export const BackgroundSeasonal = cosmeticStory("BackgroundSeasonal");
/** A car for rent. Put `cardBadge(listing)` in the `badge` slot. */
export const Rental = cosmeticStory("Rental");
export const RentalNoPhoto = cosmeticStory("RentalNoPhoto");
/** With no photo above the text, the badge is the first line. */
export const RentalBackground = cosmeticStory("RentalBackground");
export const RentalCompact = cosmeticStory("RentalCompact");
