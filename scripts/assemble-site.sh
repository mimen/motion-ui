#!/usr/bin/env bash
# Builds both galleries into _site/, the folder GitHub Pages serves:
# the web gallery at the root and the Expo web export at native/.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

bun run --cwd apps/ui-gallery build
(cd apps/ui-gallery-native && bunx expo export --platform web --output-dir dist --clear)

rm -rf _site
cp -R apps/ui-gallery/dist _site
cp -R apps/ui-gallery-native/dist _site/native
touch _site/.nojekyll
