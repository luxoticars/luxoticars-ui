import type { Season } from "./season";

export interface SeasonalPatternPaths {
  /** `"plain"` when no festival is given. */
  name: Season | "plain";
  /** Outline paths (SVG `d`), drawn with `stroke="currentColor"`. */
  stroke: string[];
  /** Solid paths (SVG `d`), drawn with `fill="currentColor"`. */
  fill: string[];
}

/**
 * The line art for a festival, in a 320 x 240 box. `null` gives the plain lines.
 */
export declare function seasonalPattern(season: Season | null): SeasonalPatternPaths;
