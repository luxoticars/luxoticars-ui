import type { Season } from "./season.js";
import type { SeasonalPatternPaths } from "./seasonal-pattern.js";

export interface CardPresentationOptions {
  /** Media above the body (default), behind it (background), or as a small tile beside it (compact). */
  variant?: "default" | "background" | "compact";
  /** Use a frosted glass surface instead of the default solid surface. */
  surface?: "default" | "glass";
  /** Draw a gradient outline and highlight along the top edge. @default false */
  seam?: boolean;
  /** Decorative line art. "seasonal" uses the Malaysian date at render time, or "plain" between festivals. Rebuild static pages or refresh cached HTML to update the motif. @default "none" */
  pattern?: "none" | "plain" | "seasonal" | Season;
}

export declare function cardPresentation(options: CardPresentationOptions): {
  className: string;
  motif: SeasonalPatternPaths | undefined;
};
