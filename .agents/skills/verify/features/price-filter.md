# Price filter

A buyer narrows listings by price: they pick a preset range, type a min and max, or drag the two knobs on the price distribution graph. All three stay in step, and the page is told the chosen range as `price_min` / `price_max`.

## Sub-features

- `preset-pick` picks a preset. The typed fields take its range, and the other presets clear.
- `range-invalid` shows an error for a typed min above the max when the field is left, and disables Apply.
- `range-apply` applies a valid typed range and reports it. Any picked preset clears.
- `knob-move` moves a graph knob by mouse or arrow key. It snaps to a bucket edge, updates the typed field, and reports the range.
- `graph-readonly` shows the graph without knobs (`controls-price-filter--with-readonly-price-graph`).
- `form-mode` turns the text range into a GET form (`controls-price-filter--as-form-without-graph`).

## How to get to it (user POV)

- Tick a checkbox in "Filter By Price Range".
- Type in "Min" / "Max", then press Enter, choose the arrow button ("Apply budget filter"), or leave the field.
- Drag or arrow-key the "Minimum/Maximum price selection knob" sliders.

## Driving it with sb.mjs

Preconditions:

- `node .agents/skills/verify/sb.mjs up marko` is ready and `doctor` prints `OK marko`.
- Story `controls-price-filter--default`. It starts with "Under $25.00" ticked, Max `25`, and a 15-bucket graph from $0 to $1500+. It has no play function.

- **Whole path.** Run `node .agents/skills/verify/sb.mjs drive marko controls-price-filter--default .agents/skills/verify/drives/price-filter.mjs`. The drive covers:
  - `preset-pick`: tick "$25.00 to $60.00". The `selection-change` action is `{ value: "25-60", selected: true }`, the fields read `25` / `60`, and "Under $25.00" is cleared.
  - `range-invalid`: type `1000` / `500` and Tab out. The alert reads "Minimum budget cannot be greater than maximum budget", Apply is disabled, and there is no `price-range-change`.
  - `range-apply`: change Min to `100`, Tab, then choose Apply. `price-range-change` is `[{ paramKey: "price_min", paramValue: 100 }, { paramKey: "price_max", paramValue: 500 }]`, the alert is empty, and the preset is cleared.
  - `knob-move`: focus the max knob and press ArrowRight. The slider value goes up by 1, `price-range-change` reports min `100` and max `600`, and Max reads `600`.
- **Graph alone.** The `controls-price-distribution-graph--*` stories render the graph by itself. Its `change` action fires on knob release.
- **Proof.** Use the evidence folder that the drive prints: `01-preset`, `02-invalid`, `03-applied`, `99-after`, and `log.txt` with the action arguments.

## Gotchas

- Validation runs when a field is left or submitted, not on each keystroke. `fill()` alone shows no error, so press Tab.
- Apply stays disabled while the range is invalid. Clicking it times out rather than failing fast.
- Preset checkboxes clear a moment after Apply. Wait for them with `until`.
- An arrow key that pushes a knob into the other knob reports nothing (#151). The `Controls/price-distribution-graph-onchange` stories cover that and a bucket swap (#149), and `.agents/skills/price-knobs/` checks both exhaustively.
