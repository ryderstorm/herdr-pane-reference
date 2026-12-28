# Contributing to Pane Reference

Use Node.js 24 and run `node --test`. Run `herdr-app check mods/pane-reference` separately with Herdr Desktop installed. For a behavior change, add a failing regression test first, then follow the acceptance checks in [the recipe](RECIPE.md) in a disposable workspace.

Keep the standalone mod in `mods/pane-reference/`. Update the README, recipe and keybinding snippet together if controls change. Use synthetic data for screenshots and demos. Never commit generated editor files or real terminal output.

To check a release from a clean commit, run `bash scripts/package.sh`. Extract the ZIP under `dist/`, install from its root into a disposable app home and verify a second installation refuses to overwrite settings. Test removal before release.