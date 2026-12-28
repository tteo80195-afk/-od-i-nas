#!/bin/sh
# Paruošia svetainės kopiją privačiai claude.ai peržiūrai: sh irankiai/perziura.sh <tuščias aplankas>
# Peržiūra neatiduoda .ifc failų, todėl kopijoje pavyzdžiai vadinasi .ifc.txt.
set -e
cd "$(dirname "$0")/.."; T="$1"; [ -n "$T" ] && [ ! -e "$T" ] || { echo "Nurodyk naują aplanką"; exit 1; }
git ls-files -co --exclude-standard index.html css js lib demo vaizdai | grep -v '\.md$' | while read -r f; do mkdir -p "$T/$(dirname "$f")"; cp "$f" "$T/$f"; done
cp lib/LICENCIJOS.md "$T/lib/LICENCIJOS.txt"
for f in "$T"/demo/ifc-skaitytuvas/*.ifc; do mv "$f" "$f.txt"; done
grep -rlE "pavyzdys(-revit)?\.ifc'" "$T/js" "$T/demo" | xargs sed -i -E "s/(pavyzdys(-revit)?)\.ifc'/\1.ifc.txt'/g"
sed -i -e 's/, viewport-fit=cover//' -e 's|</title>|</title>\n<meta name="claude:search" content="Browser 3D shopping mall in Lithuanian with an English switch. Visitors walk a corridor of shops and try eleven product demos: defence drone concepts, medical training scenes, an IFC building file reader with a cost estimate, a ring configurator, a fridge meal planner and a short story game. Calm flat colours, low-poly 3D scenes, also a plain list view.">|' "$T/index.html"
