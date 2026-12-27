import type { Meta, StoryObj } from "@storybook/marko";
import Demo from "./onchange-demo.stories.marko";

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

const parts = (canvasElement: HTMLElement) => ({
  calls: () => JSON.parse(canvasElement.querySelector<HTMLElement>(".price-onchange-demo")!.dataset.calls ?? "[]") as { min?: number; max?: number }[],
  label: (side: "min" | "max") => canvasElement.querySelector(`[data-testid="price-knob-${side}-val"]`)?.textContent?.trim(),
  knob: (side: "min" | "max") => canvasElement.querySelector<HTMLInputElement>(`.lx-price-distribution-graph__slider--${side}`)!,
});

const assert = (ok: unknown, message: string) => {
  if (!ok) throw new Error(message);
};

/** What `onChange` reports, recorded by a parent that ignores it. */
export default {
  title: "Controls/price-distribution-graph-onchange",
  component: Demo,
} satisfies Meta;

/**
 * Another filter (make, model) refetches the histogram while the price range
 * stays the same. A moved knob must not keep its index into the old buckets.
 */
export const SwapsBucketsWithTheSameCount: StoryObj = {
  args: {
    priceRanges: [{ min: 0, max: 10, count: 1 }, { min: 10, count: 1 }],
    swapTo: [{ min: 0, max: 20, count: 1 }, { min: 20, count: 1 }],
    maxValue: 15,
  },
  play: async ({ canvasElement }: Ctx) => {
    const { calls, label, knob } = parts(canvasElement);
    const swap = canvasElement.querySelector<HTMLButtonElement>(".swap-buckets")!;

    assert(JSON.stringify(calls()) === "[]", `no call before a knob moves: ${JSON.stringify(calls())}`);
    press(knob("min"), 1);
    await frame();
    assert(JSON.stringify(calls()) === JSON.stringify([{ min: 10, max: 15 }]), `after moving min to 10: ${JSON.stringify(calls())}`);

    swap.click();
    await frame();
    assert(label("min") === "0", `min label after the swap: ${label("min")}`);
    assert(label("max") === "15", `max label after the swap: ${label("max")}`);
    assert(knob("min").value === "0", `min knob value after the swap: ${knob("min").value}`);

    // The min knob is now against the max knob (15 snaps to 20): ArrowRight snaps back and reports nothing.
    press(knob("min"), 1);
    await frame();
    assert(knob("min").value === "0", `min knob value after ArrowRight: ${knob("min").value}`);
    assert(label("min") === "0", `min label after ArrowRight: ${label("min")}`);
    assert(label("max") === "15", `max label after ArrowRight: ${label("max")}`);
    assert(
      JSON.stringify(calls()) === JSON.stringify([{ min: 10, max: 15 }]),
      `the stale drag must not report the new edges: ${JSON.stringify(calls())}`,
    );
  },
};

/**
 * The parent's max (5) is below the first edge, so the max knob snaps up to 20
 * and the min knob sits against it. An arrow key on the min knob moves nothing
 * and must report nothing, not `{ min: 10, max: 5 }`.
 */
export const BlockedKnobWithMaxBelowTheGraph: StoryObj = {
  args: { priceRanges: [{ min: 10, max: 20, count: 1 }, { min: 20, count: 1 }], maxValue: 5 },
  play: async ({ canvasElement }: Ctx) => {
    const { calls, label, knob } = parts(canvasElement);
    press(knob("min"), 1);
    await frame();
    assert(JSON.stringify(calls()) === "[]", `a knob that cannot move reported ${JSON.stringify(calls())}`);
    assert(knob("min").value === "0" && label("max") === "5", `knobs after ArrowRight: min ${knob("min").value}, max label ${label("max")}`);

    press(knob("max"), 1);
    await frame();
    assert(JSON.stringify(calls()) === JSON.stringify([{ min: 10 }]), `after moving max to the open end: ${JSON.stringify(calls())}`);
  },
};

/** The same with the parent's min (11) above a closed last edge (10): ArrowLeft on the max knob reports nothing. */
export const BlockedKnobWithMinAboveTheGraph: StoryObj = {
  args: { priceRanges: [{ min: 0, max: 10, count: 1 }], minValue: 11 },
  play: async ({ canvasElement }: Ctx) => {
    const { calls, knob } = parts(canvasElement);
    press(knob("max"), -1);
    await frame();
    assert(JSON.stringify(calls()) === "[]", `a knob that cannot move reported ${JSON.stringify(calls())}`);
    assert(knob("max").value === "1", `max knob value after ArrowLeft: ${knob("max").value}`);
  },
};
