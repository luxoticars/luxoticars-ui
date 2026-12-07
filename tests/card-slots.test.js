import { test } from "node:test";
import assert from "node:assert/strict";
import { assertCardSlots } from "../src/utils/card-slots.js";

test("accepts a complete card", () => {
  assert.doesNotThrow(() =>
    assertCardSlots({ href: "/m/abc/", titleText: "Range Rover Vogue", priceText: "MYR 450,000" }),
  );
});

test("throws on empty href, allows omitted", () => {
  assert.throws(
    () => assertCardSlots({ href: "", titleText: "x", priceText: "y" }),
    { message: "Card: `href` must not be empty when set." },
  );
  assert.throws(
    () => assertCardSlots({ href: "   ", titleText: "x", priceText: "y" }),
    { message: "Card: `href` must not be empty when set." },
  );
  assert.doesNotThrow(() => assertCardSlots({ href: undefined, titleText: "x", priceText: "y" }));
});

test("throws without title text", () => {
  assert.throws(
    () => assertCardSlots({ href: "/m/a/", titleText: "", priceText: "MYR 1" }),
    { message: "Card: `title` slot is required and must not be empty." },
  );
  assert.throws(
    () => assertCardSlots({ href: "/m/a/", titleText: "  ", priceText: "MYR 1" }),
    { message: "Card: `title` slot is required and must not be empty." },
  );
});

test("throws without price text", () => {
  assert.throws(
    () => assertCardSlots({ href: "/m/a/", titleText: "Car", priceText: "" }),
    { message: "Card: `price` slot is required and must not be empty." },
  );
});
