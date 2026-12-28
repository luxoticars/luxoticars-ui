# Dialog

A trigger button opens a modal dialog, such as the "Delete this listing?" confirmation. Focus moves into it and the page behind it is unreachable. Escape or a choice closes it, focus goes back to the trigger, and the page learns which choice was made.

## Sub-features

- `dialog-open` opens from the trigger as a modal `dialog` or `alertdialog`, with focus on the safe choice.
- `dialog-modal` keeps Tab from reaching the page behind.
- `dialog-escape` closes on Escape and returns focus to the trigger.
- `dialog-choice` closes on a footer button and sets `returnValue` to that button's `value`.
- Layout variants: Lightbox, Narrow, Wide, Large, Fullscreen, Panel, Panel End, Form, Image, Long Content.

## How to get to it (user POV)

- Click the trigger button, here "Delete listing".

## Driving it with sb.mjs

Preconditions:

- `up astro` and/or `up host` is ready and `doctor` is `OK`.
- Astro story `components-dialog--confirm` or host story `html-createdialog--confirm`. Neither has a play function.

- **Confirm flow.** Run `node .agents/skills/verify/sb.mjs drive astro components-dialog--confirm .agents/skills/verify/drives/dialog.mjs` and the same with `host html-createdialog--confirm`. The drive clicks "Delete listing". The alertdialog "Delete this listing?" appears with focus on "Cancel". Four Tabs stay inside the dialog or the browser's own UI. Escape hides it and focus returns to "Delete listing". After reopening, "Delete" closes it, focus returns to "Delete listing", and `returnValue` is `"delete"`.
- **Layout variants.** For each variant, run `drive astro components-dialog--<variant>` without a script. Click its trigger in a small drive if needed, and compare the screenshots at `--width=390` and `--width=1280`.
- **Proof.** Use `01-open` and `log.txt` (the step `returnValue "delete"`).

## Gotchas

- A native modal `<dialog>` sits in the top layer. Find it with `page.getByRole`, not `root`.
- In a modal `<dialog>`, Tab moves from the last control to the browser's own UI (`activeElement` is `<body>`) and then back. That is expected, not a focus leak. A leak is focus on an element of the page behind.
- The Astro component and `createDialog` must agree. Drive both after changing `src/utils/dialog.js` or the dialog CSS.
