#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
slug=herdr-pane-reference
mod=mods/${slug#herdr-}
if [[ -n $(git status --porcelain) ]]; then echo 'Package a clean checkout only.' >&2; exit 1; fi
node --test
node --input-type=module <<'JS'
import {readFileSync as read} from 'node:fs';
import {execFileSync} from 'node:child_process';
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
for (const f of files) {
  if (/^(layouts|dist|\.hermes)\/|(^|\/)(gpui-kit\.d\.ts|jsconfig\.json)$/.test(f)) throw Error(f);
  if (f.endsWith('.json')) JSON.parse(read(f));
}
const rec=read('RECIPE.md','utf8');
let pos=0;
for (const h of ['What you see','How it behaves','Built from','Watch out','Done when']) {
  pos=rec.indexOf('\n## '+h+'\n',pos+1); if(pos<0) throw Error(h);
}
for (const f of ['README.md','RECIPE.md','CONTRIBUTING.md','SECURITY.md']) {
  for (const [,target] of read(f,'utf8').matchAll(/\]\(([^)]+)\)/g)) {
    if (!target.startsWith('https://') && !files.includes(target)) throw Error(target);
  }
}
JS
mkdir -p dist
zip=dist/$slug.zip
git archive --format=zip --prefix="$slug/" -o "$zip" HEAD -- README.md RECIPE.md LICENSE CONTRIBUTING.md SECURITY.md keys.json preview.png docs/demo.gif package.json '*.test.js' scripts/package.sh "$mod"
unzip -tq "$zip"
for path in README.md RECIPE.md LICENSE keys.json preview.png docs/demo.gif "$mod/main.js" "$mod/mod.json" "$mod/config.js"; do
  unzip -p "$zip" "$slug/$path" | cmp - "$path"
done
(cd dist && sha256sum "$slug.zip" > "$slug.zip.sha256" && sha256sum -c "$slug.zip.sha256")