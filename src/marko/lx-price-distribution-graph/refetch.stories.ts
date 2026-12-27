import type { Meta, StoryObj } from "@storybook/marko";
import RefetchDemo from "./refetch-demo.stories.marko";

type Ctx = { canvasElement: HTMLElement };

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

// An arrow key on a range input, as Chromium does it: step within min..max, then fire input and change,
// even if the tag then snaps the knob back. Plain DOM, so the play also runs in the published Storybook.
const press = (input: HTMLInputElement, by: 1 | -1) => {
  const next = Math.min(Number(input.max), Math.max(Number(input.min), Number(input.value) + by));
  if (String(next) === input.value) return;
  input.value = String(next);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
};

/**
 * Another filter (make, model) refetches the histogram while the price range
 * stays the same. A moved knob must not keep its index into the old buckets.
 */
export default {
  title: "Controls/price-distribution-graph-refetch",
  component: RefetchDemo,
} satisfies Meta;

export const SwapsBucketsWithTheSameCount: StoryObj = {
  play: async ({ canvasElement }: Ctx) => {
    const demo = canvasElement.querySelector<HTMLElement>(".price-refetch-demo")!;
    const calls = () => JSON.parse(demo.dataset.calls ?? "[]") as { min?: number; max?: number }[];
    const label = (side: "min" | "max") => canvasElement.querySelector(`[data-testid="price-knob-${side}-val"]`)?.textContent?.trim();
    const minKnob = () => canvasElement.querySelector<HTMLInputElement>(".lx-price-distribution-graph__slider--min")!;
    const swap = canvasElement.querySelector<HTMLButtonElement>(".swap-buckets")!;
    const assert = (ok: unknown, message: string) => {
      if (!ok) throw new Error(message);
    };

    assert(JSON.stringify(calls()) === "[]", `no call before a knob moves: ${JSON.stringify(calls())}`);
    press(minKnob(), 1);
    await frame();
    assert(JSON.stringify(calls()) === JSON.stringify([{ min: 10, max: 15 }]), `after moving min to 10: ${JSON.stringify(calls())}`);

    swap.click();
    await frame();
    assert(label("min") === "0", `min label after the swap: ${label("min")}`);
    assert(label("max") === "15", `max label after the swap: ${label("max")}`);
    assert(minKnob().value === "0", `min knob value after the swap: ${minKnob().value}`);

    press(minKnob(), -1);
    await frame();
    assert(label("min") === "0", `min label after ArrowLeft: ${label("min")}`);
    assert(label("max") === "15", `max label after ArrowLeft: ${label("max")}`);
    press(minKnob(), 1);
    await frame();
    for (const [i, call] of calls().entries()) {
      assert(call.min == null || call.max == null || call.min <= call.max, `call ${i} has min above max: ${JSON.stringify(call)}`);
    }
    assert(
      JSON.stringify(calls()) === JSON.stringify([{ min: 10, max: 15 }, { min: 0, max: 15 }]),
      `the stale drag must not report the new edges: ${JSON.stringify(calls())}`,
    );
  },
};
