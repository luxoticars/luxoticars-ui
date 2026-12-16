import { test } from "node:test";
import assert from "node:assert/strict";
import { isSeason, seasonOn } from "@luxoticars/ui/utils/season";

// Noon in Kuala Lumpur on that day.
const myt = (ymd) => new Date(`${ymd}T12:00:00+08:00`);

test("each festival shows for one week, from two days before its day", () => {
  assert.equal(seasonOn(myt("2026-12-22")), null);
  assert.equal(seasonOn(myt("2026-12-23")), "christmas");
  assert.equal(seasonOn(myt("2026-12-29")), "christmas");
  assert.equal(seasonOn(myt("2026-12-30")), null);
});

test("the Malaysian date decides, not UTC", () => {
  // 23 December 00:30 in Kuala Lumpur is still 22 December in UTC.
  assert.equal(seasonOn(new Date("2026-12-23T00:30:00+08:00")), "christmas");
});

for (const [day, season] of [
  ["2027-04-29", "labour"],
  ["2027-05-09", "mothers"], // second Sunday of May
  ["2027-08-31", "merdeka"],
  ["2027-03-10", "raya"],
  ["2027-10-28", "deepavali"],
  ["2026-07-01", null],
]) {
  test(`on ${day} it is ${season}`, () => {
    assert.equal(seasonOn(myt(day)), season);
  });
}

test("where two weeks overlap the nearer festival wins, the coming one on a tie", () => {
  // 2027: Chinese New Year on 6 February, Ramadan from 8 February.
  assert.equal(seasonOn(myt("2027-02-05")), "cny");
  assert.equal(seasonOn(myt("2027-02-07")), "ramadan");
  assert.equal(seasonOn(myt("2027-02-09")), "ramadan");
});

test("isSeason narrows a string to a known festival", () => {
  assert.equal(isSeason("raya"), true);
  assert.equal(isSeason("none"), false);
  assert.equal(isSeason(null), false);
});
