# Pane Reference for Herdr Desktop

**Tell your agent exactly which terminal you mean.** Copy a neighboring terminal’s identifiers into a message without leaving your prompt. Press **Alt+Shift+P**, move with the arrows or I/J/K/L, then press **Enter**. Paste wherever you want. Shift+Enter copies just the pane ID. Escape cancels.

![Picker and example keyboard sequence](docs/demo.gif)

Illustrated keystrokes over an isolated Desktop capture. The picker shows a map of the current tab, not terminal contents.

## How do I reference another terminal?

Instead of saying “the bottom-right pane,” paste a reference like this:

```text
Here is the Herdr Desktop pane for reference: p123 (terminal: t3)
```

[Static preview](preview.png) · [Rebuild recipe](RECIPE.md)

## Install on Linux

Community mod tested with [Herdr Desktop](https://herdr.dev/) 0.1.21 on Linux. Requires the default local core and `wl-copy` on Wayland or `xclip` on X11. The interactive clipboard test used X11. Native Wayland copying has not been verified. Mods run with your desktop permissions. Review the JavaScript before installing.

### Install with an agent

```text
Inspect https://github.com/ryderstorm/herdr-pane-reference, including README.md, RECIPE.md, keys.json and the mod source. Read the installed Herdr Desktop AGENTS.md. Explain permissions and check dependencies before installing. Preserve existing mods, layouts and keybindings. Stop before overwriting files or taking an occupied shortcut. Validate the installed folder with herdr-app check, demonstrate the shortcut, and explain removal.
```

### Install manually

From the [release archive](https://github.com/ryderstorm/herdr-pane-reference/releases) or a checkout, run this once. It refuses to replace an existing mod. Herdr checks HERDR_APP_HOME first, then XDG_CONFIG_HOME, then the default configuration directory.

```bash
(
  set -eu
  app="${HERDR_APP_HOME:-${XDG_CONFIG_HOME:-$HOME/.config}/herdr-app}"
  herdr-app check mods/pane-reference
  mkdir -p "$app/mods"
  mkdir "$app/mods/pane-reference"
  cp mods/pane-reference/mod.json mods/pane-reference/*.js "$app/mods/pane-reference/"
  herdr-app check "$app/mods/pane-reference"
)
```

Merge the `global` entry from [keys.json](keys.json) into the app’s keys.json. Don’t replace your keymap. Choose another free shortcut if Alt+Shift+P is taken.

## Configure, update or uninstall

Edit the installed `config.js` to change the sentence. Keep `{pane}` and `{terminal}` as placeholders. For upgrades, move the old folder outside `mods`, install again, and reapply your template. To uninstall, remove the binding and move the folder outside `mods`.

## Scope and verification

The picker reads local layout metadata and checks the pane/terminal pair before copying. It does not read scrollback, send keys, or grant access. Clipboard managers may retain copied identifiers. IDs can become stale. Recheck them before using them. Remote layouts and non-default core paths are not supported.

Run `node --test` with modern Node.js and `herdr-app check mods/pane-reference`. See [RECIPE.md](RECIPE.md) for manual checks.
## Troubleshooting

If the map is stale, reopen it after resizing or splitting. If copying fails, check that the clipboard utility for your session is on Desktop’s PATH.

## Related Herdr mod

[Find the terminal that printed an error](https://github.com/ryderstorm/herdr-global-search). The two mods work independently.

## Support and development

[Report a bug](https://github.com/ryderstorm/herdr-pane-reference/issues/new) with your Desktop version, session type and synthetic reproduction steps. Never include private terminal history. See [Contributing](CONTRIBUTING.md) for local checks and [Security](SECURITY.md) for sensitive reports. [MIT license](LICENSE).