# Copy Pane ID — Visual Pane Picker

Give an AI coding agent an exact reference to another Herdr Desktop pane without leaving your draft. Press Alt+Shift+P and choose a neighbor. Enter copies the pane ID and terminal ID together to the clipboard. Shift+Enter copies only the pane ID.

![Copy Pane ID — Visual Pane Picker](preview.png)

## What you see

Use a 574 × 288 top popup offset 56 px. On the theme popover background, stack a 17 px semibold heading, a 540 × 154 map, the accent-colored pane ID, and a 13 px shortcut guide. Label each tile with its terminal ID. Give the selected tile an accent outline and checkmark.

## How it behaves

Alt+Shift+P opens the map on the focused pane. Arrow keys and I/J/K/L move the highlight between neighbors without wrapping. Enter copies the configured phrase, Shift+Enter copies only the pane ID, and Escape cancels. Show a success toast only after copying. All agent states behave identically. There are no hover or click controls.

## Built from

Bind `alt-shift-p` to `mod.open:pane-reference` in the global keymap. Default to `Here is the Herdr Desktop pane for reference: {pane} (terminal: {terminal})`. Verify IDs with `herdr-app ls`. Set place to none in mod.json. In main.js use a GPUI focus handle and stop key propagation. Read ~/.local/state/herdr-core/default/docs.json with home() and readTextFile(). Match focused() space and tab in the herdr-app document. In picker.js recursively divide a unit rectangle by row and column weights. Match terminal blocks against panes(), respecting zoom. Rank overlapping neighbors by gap then center distance. Recheck the target before formatting config.js placeholders. Use exec with a fixed shell script and positional text argument for wl-copy or xclip. Call notify and closeOverlay(props().overlay).

## Watch out

The local split schema is internal. Pixel sizes are approximate and small tiles may clip. Reopen after rearranging panes. Never derive positions from list order or interpolate clipboard text into shell code.

## Done when

In a four-terminal tab, type a draft at bottom left, open the picker and press Right then Enter. Paste and compare both IDs with the destination’s live pane and terminal IDs. Confirm the draft and focus survived. Repeat with Shift+Enter and check only the ID appears. Cancel with Escape and verify the clipboard stays unchanged.
