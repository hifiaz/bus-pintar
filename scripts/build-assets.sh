#!/usr/bin/env bash
# Bangun ulang semua aset 3D dari sumber Sculta (sculta/*.sculta) -> public/models/*.glb
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/models preview

MODELS=(bus tree bush house house_b house_c busstop star cloud building_a building_b)

for m in "${MODELS[@]}"; do
  printf "== %-12s " "$m"
  sculta eval --strict --scene --out "public/models/$m.glb" \
    --render "preview/$m.png" --size 480 --view iso "sculta/$m.sculta" | grep -E "^(OK|ERR)" | head -1
done

# pratinjau tambahan untuk bus
sculta render --scene --out preview/bus_front.png --size 480 --view back  sculta/bus.sculta > /dev/null
sculta render --scene --out preview/bus_side.png  --size 480 --view left  sculta/bus.sculta > /dev/null

echo "Selesai: $(ls public/models/*.glb | wc -l | tr -d ' ') model GLB di public/models/"
