import CardSkeleton from "../../src/astro/ui/CardSkeleton.astro";
import { assertCardSkeleton, presentationControls } from "../card-cases";

/**
 * The loading state of `Card`: the same box and line heights, so nothing moves
 * when the card arrives. It is hidden from screen readers. Set
 * `aria-busy="true"` on the list that holds it and say that it is loading in text.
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
};

const story = (args: Parameters<typeof assertCardSkeleton>[1] = {}) => ({
  args,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => assertCardSkeleton(canvasElement, args),
});

export const Default = story();
export const Background = story({ variant: "background" });
export const Compact = story({ variant: "compact" });
export const Glass = story({ surface: "glass", seam: true });
