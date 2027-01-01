import type { Meta, StoryObj } from "@storybook/marko";
import CardSkeleton, { type Input } from "./index.marko";
import { assertCardSkeleton, presentationControls } from "../../../stories/card-cases";

/**
 * `<lx-card-skeleton>`, the loading state of `<lx-card>`. Discovered through
 * marko.json. Hidden from screen readers, so the list that holds it says that
 * it is loading:
 *
 * ```marko
 * div aria-busy="true"
 *   p.sr-only -- Loading listings
 *   lx-card-skeleton
 * ```
 */
export default {
  title: "Components/CardSkeleton",
  component: CardSkeleton,
  tags: ["autodocs"],
  argTypes: {
    variant: presentationControls.variant,
    surface: presentationControls.surface,
    seam: presentationControls.seam,
  },
} satisfies Meta<Input>;

type Story = StoryObj<Input>;

const story = (args: Input = {}): Story => ({
  args,
  play: async ({ canvasElement }) => assertCardSkeleton(canvasElement, args),
});

export const Default = story();
export const Background = story({ variant: "background" });
export const Compact = story({ variant: "compact" });
export const Glass = story({ surface: "glass", seam: true });
