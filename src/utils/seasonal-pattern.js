/*
  One festival motif per season, plain lines otherwise.
  Every path is drawn in a 320 × 240 box.
*/
import { isSeason } from "./season.js";

const circle = (cx, cy, r) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const ellipse = (cx, cy, rx, ry) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
const polar = (cx, cy, r, angle) =>
  `${(cx + r * Math.cos(angle)).toFixed(1)} ${(cy + r * Math.sin(angle)).toFixed(1)}`;
/** Points alternate between the outer and inner radius. */
const star = (cx, cy, outer, inner, points) =>
  "M" + Array.from({ length: points * 2 }, (_, i) => polar(cx, cy, i % 2 ? inner : outer, (Math.PI * i) / points - Math.PI / 2)).join("L") + "Z";
const gear = (cx, cy, r, teeth) =>
  "M" + Array.from({ length: teeth * 4 }, (_, i) => {
    const angle = (2 * Math.PI * (i - 0.5)) / (teeth * 4);
    return polar(cx, cy, i % 4 < 2 ? r : r * 0.8, angle);
  }).join("L") + "Z" + circle(cx, cy, r * 0.32);
const snowflake = (cx, cy, r) =>
  [0, 1, 2].map((i) => `M${polar(cx, cy, r, (Math.PI * i) / 3)}L${polar(cx, cy, r, (Math.PI * i) / 3 + Math.PI)}`).join("");
const flower = (cx, cy, r) =>
  Array.from({ length: 5 }, (_, i) => {
    const angle = (2 * Math.PI * i) / 5 - Math.PI / 2;
    return circle(+(cx + r * Math.cos(angle)).toFixed(1), +(cy + r * Math.sin(angle)).toFixed(1), r * 0.8);
  }).join("") + circle(cx, cy, r * 0.35);
const sparkle = (cx, cy, r) =>
  `M${cx} ${cy - r}L${cx + r / 4} ${cy - r / 4}L${cx + r} ${cy}L${cx + r / 4} ${cy + r / 4}L${cx} ${cy + r}L${cx - r / 4} ${cy + r / 4}L${cx - r} ${cy}L${cx - r / 4} ${cy - r / 4}Z`;
const heart = (cx, cy, s) =>
  `M${cx} ${cy + s}C${cx - 1.4 * s} ${cy + 0.1 * s} ${cx - 1.1 * s} ${cy - 1.1 * s} ${cx - 0.4 * s} ${cy - s}C${cx - 0.1 * s} ${cy - s} ${cx} ${cy - 0.7 * s} ${cx} ${cy - 0.5 * s}C${cx} ${cy - 0.7 * s} ${cx + 0.1 * s} ${cy - s} ${cx + 0.4 * s} ${cy - s}C${cx + 1.1 * s} ${cy - 1.1 * s} ${cx + 1.4 * s} ${cy + 0.1 * s} ${cx} ${cy + s}Z`;
/** A woven ketupat: a diamond with two weave lines each way and two ribbon tails. */
const ketupat = (cx, cy, r) => {
  const weave = [1 / 3, 2 / 3].map((t) =>
    `M${cx - r + r * t} ${cy - r * t}L${cx + r * t} ${cy + r - r * t}M${cx + r * t} ${cy - r + r * t}L${cx - r + r * t} ${cy + r * t}`,
  ).join("");
  return `M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z${weave}M${cx} ${cy + r}q${-r / 6} ${r / 2.5} ${-r / 2.4} ${r / 1.7}M${cx} ${cy + r}q${r / 7} ${r / 2.7} ${r / 2.7} ${r / 2}`;
};

/** Hanging bulbs along one swag of a string of lights. */
const lights = (x0, x1, y, sag) => {
  const bulbs = [0.2, 0.4, 0.6, 0.8].map((t) => {
    const x = x0 + (x1 - x0) * t;
    const by = y + sag * 2 * t * (1 - t);
    return `M${x} ${by}v4${ellipse(x, by + 9, 3, 5)}`;
  });
  return `M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag} ${x1} ${y}${bulbs.join("")}`;
};

const PATTERNS = {
  plain: {
    stroke: ["M0 132H320M232 0V240", circle(232, 132, 150), "M40 240C80 120 150 40 320 10"],
    fill: [circle(232, 132, 4)],
  },
  christmas: {
    stroke: [
      "M196 158h108a12 12 0 0 1 0 24h-108a12 12 0 0 1 0-24Z",
      "M204 158C210 110 240 72 280 64C298 61 309 76 303 96",
      "M292 158C286 130 287 110 299 100",
      circle(303, 104, 10),
      snowflake(70, 44, 9), snowflake(150, 206, 7), snowflake(246, 28, 6), snowflake(30, 150, 6),
    ],
    fill: [],
  },
  cny: {
    stroke: [
      "M250 0V42M238 42h24v8h-24ZM238 140h24v8h-24Z",
      ellipse(250, 95, 46, 47), ellipse(250, 95, 24, 47), "M250 48V142",
      "M244 148V186M250 148V192M256 148V186",
      flower(110, 204, 7), flower(176, 34, 6), flower(46, 92, 5),
    ],
    fill: [],
  },
  ramadan: {
    stroke: [
      "M255 0V34", circle(255, 40, 6),
      "M240 58h30l-8-12h-14Z",
      "M236 58h38l8 50-8 50h-38l-8-50Z", "M255 58V158M228 108h54",
      "M242 158h26l-6 12h-14Z",
    ],
    fill: [sparkle(186, 56, 7), sparkle(300, 196, 6), sparkle(132, 26, 5), sparkle(70, 190, 5)],
  },
  raya: {
    stroke: [ketupat(250, 110, 58), ketupat(78, 46, 24), ketupat(150, 212, 16)],
    fill: [],
  },
  labour: {
    stroke: [gear(248, 112, 56, 10), gear(176, 196, 30, 8), gear(60, 40, 18, 6)],
    fill: [],
  },
  mothers: {
    stroke: [heart(250, 112, 44), heart(110, 206, 12), heart(184, 36, 9), flower(52, 120, 7), flower(300, 210, 6)],
    fill: [],
  },
  merdeka: {
    stroke: [
      "M196 26V226",
      "M196 36C230 26 262 48 304 36V120C262 132 230 110 196 120Z",
      "M196 64C230 54 262 76 304 64M196 92C230 82 262 104 304 92",
      star(226, 64, 14, 6, 14),
      ...Array.from({ length: 12 }, (_, i) => `M${polar(80, 56, 10, (Math.PI * i) / 6)}L${polar(80, 56, 26, (Math.PI * i) / 6)}`),
    ],
    fill: [],
  },
  deepavali: {
    stroke: [
      lights(0, 160, 30, 50), lights(160, 320, 30, 50),
      "M196 172Q250 222 304 172Q290 164 250 164Q210 164 196 172Z",
      "M250 162C238 144 246 128 250 116C254 128 262 144 250 162Z",
    ],
    fill: [],
  },
};

/**
 * The paths to draw for a season. `null` (no festival on) gives the plain lines.
 * `stroke` paths are outlines; `fill` paths are solid.
 */
export function seasonalPattern(season) {
  const name = isSeason(season) ? season : "plain";
  return { name, ...PATTERNS[name] };
}
