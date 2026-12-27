# Herdr Pane Reference

Copy a neighboring terminal’s identifiers into a message without leaving your prompt. Press **Alt+Shift+P**, move with the arrows or I/J/K/L, then press **Enter**. Paste wherever you want. Shift+Enter copies just the pane ID. Escape cancels.

![Picker and example keyboard sequence](docs/demo.gif)

Illustrated keystrokes over an isolated Desktop capture. The picker shows a map of the current tab, not terminal contents.

Example clipboard text:

```text
Here is the Herdr Desktop pane for reference: p123 (terminal: t3)
```

## Install on Linux

Use Herdr Desktop with its default local core and `wl-copy` (Wayland) or `xclip` (X11). Review the code first: mods run with your user permissions. From this checkout, run the following once. It refuses to replace an existing install.

```sh
app="${HERDR_APP_HOME:-${XDG_CONFIG_HOME:-$HOME/.config}/herdr-app}"
mkdir -p "$app/mods" && mkdir "$app/mods/pane-reference" &&
  cp mods/pane-reference/mod.json "$app/mods/pane-reference/" &&
  cp mods/pane-reference/*.js "$app/mods/pane-reference/"
```

Merge the `global` entry from [keys.json](keys.json) into the app’s keys.json. Don’t replace your keymap. Choose another free shortcut if Alt+Shift+P is taken.

Edit the installed `config.js` to change the sentence. Keep `{pane}` and `{terminal}` as placeholders. For upgrades, move the old folder outside `mods`, install again, and reapply your template. To uninstall, remove the binding and move the folder outside `mods`.

## Scope and verification

The picker reads local layout metadata and checks the pane/terminal pair before copying. It does not read scrollback, send keys, or grant access. Clipboard managers may retain copied identifiers. IDs can become stale. Recheck them before using them. Remote layouts and non-default core paths are not supported.

Run `node --test` with modern Node.js and `herdr-app check mods/pane-reference`. See [RECIPE.md](RECIPE.md) for manual checks.
