import { isSeason, seasonOn } from "./season.js";
import { seasonalPattern } from "./seasonal-pattern.js";

export function cardPresentation({ variant, surface, seam, pattern }) {
  const className = [
    "lx-card",
    variant === "background" && "lx-card--background",
    variant === "compact" && "lx-card--compact",
    surface === "glass" && "lx-card--glass",
    seam && "lx-card--seam",
  ].filter(Boolean).join(" ");

  const season = pattern === "seasonal" ? seasonOn() : isSeason(pattern) ? pattern : null;
  const motif = pattern === "plain" || pattern === "seasonal" || season ? seasonalPattern(season) : undefined;

  return { className, motif };
}
