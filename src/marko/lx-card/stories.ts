import type { Meta, StoryObj } from "@storybook/marko";
import Card, { type Input } from "./index.marko";
import StoryCard, { type Input as StoryInput } from "./story-card.stories.marko";
import { assertCardTree, cases, presentationControls, type CardCase } from "../../../stories/card-cases";

/**
 * `<lx-card>` for Marko 6 apps. Discovered through marko.json:
 *
 * ```marko
 * lx-card href="/m/abc/" headingId="card-1"
 *   @media
 *     img.lx-card__image src="/m/abc/cover/" alt="" width="640" height="480" loading="lazy" decoding="async"
 *   @kicker -- 2021 · Land Rover
 *   @title -- Range Rover Vogue
 *   @price -- MYR 450,000
 * ```
 *
 * Cases are shared with the Astro stories (`stories/card-cases.ts`).
 * Storybook args cannot pass an AttrTag body — a string `content` is read as a
 * tag name — so each story renders `story-card.stories.marko`, which turns the
 * case HTML into real `@title` / `@price` / … bodies.
 */
export default {
  title: "Components/Card",
  component: Card,
  tags: ["autodocs"],
  argTypes: {
    href: { control: "text", description: "Target of the stretched title link. Omit for a plain-text title." },
    ...presentationControls,
    content: { description: "Default body content below the card's details. Set --lx-card-accent to tint a compact media tile." },
    headingLevel: {
      control: "inline-radio",
      options: [2, 3],
      description: "`2` or `3`.",
      table: { defaultValue: { summary: "2" } },
    },
    headingId: { control: "text", description: "Optional id on the heading." },
    linkLabel: { control: "text", description: "Optional aria-label on the stretched link." },
  },
} satisfies Meta<Input>;

type Story = StoryObj<StoryInput>;

const play =
  (name: keyof typeof cases) =>
  async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    assertCardTree(canvasElement, name);
  };

function toArgs(name: keyof typeof cases): StoryInput {
  const c = cases[name] as CardCase;
  return {
    href: c.href,
    variant: c.variant,
    surface: c.surface,
    seam: c.seam,
    pattern: c.pattern,
    headingLevel: c.headingLevel,
    headingId: c.headingId,
    linkLabel: c.linkLabel,
    class: c.class,
    mediaHtml: c.slots.media,
    badgeHtml: c.slots.badge,
    kickerHtml: c.slots.kicker,
    titleHtml: c.slots.title,
    priceHtml: c.slots.price,
    metaHtml: c.slots.meta,
    locationHtml: c.slots.location,
    actionHtml: c.slots.action,
    extraHtml: c.slots.extra,
  };
}

const render = (args: StoryInput) => ({ component: StoryCard, input: args });

export const Default: Story = { args: toArgs("Default"), render, play: play("Default") };
export const ImageBackground: Story = { args: toArgs("ImageBackground"), render, play: play("ImageBackground") };
export const NoPhoto: Story = { args: toArgs("NoPhoto"), render, play: play("NoPhoto") };
export const WithKickerMetaLocation: Story = {
  args: toArgs("WithKickerMetaLocation"),
  render,
  play: play("WithKickerMetaLocation"),
};
export const WithAction: Story = { args: toArgs("WithAction"), render, play: play("WithAction") };
export const HeadingLevel3: Story = { args: toArgs("HeadingLevel3"), render, play: play("HeadingLevel3") };
export const PriorityImage: Story = { args: toArgs("PriorityImage"), render, play: play("PriorityImage") };
export const CompactGlass: Story = { args: toArgs("CompactGlass"), render, play: play("CompactGlass") };
export const CompactPromo: Story = { args: toArgs("CompactPromo"), render, play: play("CompactPromo") };
export const DefaultGlass: Story = { args: toArgs("DefaultGlass"), render, play: play("DefaultGlass") };
export const BackgroundSeasonal: Story = { args: toArgs("BackgroundSeasonal"), render, play: play("BackgroundSeasonal") };
export const Rental: Story = { args: toArgs("Rental"), render, play: play("Rental") };
export const RentalNoPhoto: Story = { args: toArgs("RentalNoPhoto"), render, play: play("RentalNoPhoto") };
export const RentalBackground: Story = { args: toArgs("RentalBackground"), render, play: play("RentalBackground") };
export const RentalCompact: Story = { args: toArgs("RentalCompact"), render, play: play("RentalCompact") };
