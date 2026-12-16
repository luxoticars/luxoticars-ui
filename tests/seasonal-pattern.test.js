import { test } from "node:test";
import assert from "node:assert/strict";
import { SEASONS } from "../src/utils/season.js";
import { seasonalPattern } from "../src/utils/seasonal-pattern.js";

test("every season draws something, under its own name", () => {
  for (const season of SEASONS) {
    const { name, stroke, fill } = seasonalPattern(season);
    assert.equal(name, season);
    assert.ok(stroke.length > 0, `${season} has no outlines`);
    for (const d of [...stroke, ...fill]) assert.match(d, /^M[\d.\-]/, `${season}: ${d}`);
    assert.ok(![...stroke, ...fill].some((d) => /NaN|undefined/.test(d)), `${season} has a broken path`);
  }
});

test("no festival gives the plain lines", () => {
  const plain = seasonalPattern(null);
  assert.equal(plain.name, "plain");
  assert.ok(plain.stroke.length > 0);
});
