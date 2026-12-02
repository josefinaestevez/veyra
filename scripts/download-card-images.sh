#!/usr/bin/env bash
# Downloads all 78 card images from Wikimedia Commons and saves them to
# public/images/cards/ using the app's naming convention.
#
# Source: scans of the original 1909 Rider-Waite deck (Pamela Colman Smith,
# A. E. Waite), "Roses & Lilies" edition, which are in the public domain:
# https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_(Roses_%26_Lilies)
#
# Each scan is scaled to fit 350x600 without distortion, centred on a white
# background (matching the scans' own white corners) and saved as JPEG.
#
# Requirements: curl, python3 with Pillow (pip install Pillow).
# Usage: bash scripts/download-card-images.sh
#   Existing output files are skipped; delete a file to fetch it again.

set -euo pipefail

cd "$(dirname "$0")/.."

COMMONS="https://commons.wikimedia.org/wiki/Special:FilePath"
USER_AGENT="veyra-card-fetch/1.0 (https://github.com/josefinaestevez/veyra)"
DEST="public/images/cards"
WIDTH=350
HEIGHT=600
QUALITY=82

if ! python3 -c "import PIL" 2>/dev/null; then
  echo "error: python3 with Pillow is required (pip install Pillow)" >&2
  exit 1
fi

CACHE="$(mktemp -d)"
trap 'rm -rf "${CACHE:?}"' EXIT

# convert <source> <dest>: fit inside WIDTHxHEIGHT, pad with white, save JPEG.
convert() {
  python3 - "$1" "$2" "$WIDTH" "$HEIGHT" "$QUALITY" <<'PY'
import sys
from PIL import Image
src, dest, w, h, q = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:])
im = Image.open(src).convert("RGB")
im.thumbnail((w, h), Image.LANCZOS)
canvas = Image.new("RGB", (w, h), (255, 255, 255))
canvas.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
canvas.save(dest, "JPEG", quality=q, optimize=True, progressive=True)
PY
}

# fetch <commons file name> <dest path>
fetch() {
  local name="$1" dest="$2"
  if [ -f "$dest" ]; then
    echo "  skip  $dest"
    return
  fi
  echo "  fetch $dest  <-  $name"
  local tmp="$CACHE/source.jpeg"
  curl -sSfL --retry 5 --retry-delay 5 -A "$USER_AGENT" \
    "$COMMONS/${name// /_}" -o "$tmp"
  mkdir -p "$(dirname "$dest")"
  convert "$tmp" "$dest"
  sleep 1 # be polite to Wikimedia
}

# ── Major Arcana ───────────────────────────────────────────────────────────────
majors=(
  "00 Fool:the-fool" "01 Magician:the-magician" "02 High Priestess:the-high-priestess"
  "03 Empress:the-empress" "04 Emperor:the-emperor" "05 Hierophant:the-hierophant"
  "06 Lovers:the-lovers" "07 Chariot:the-chariot" "08 Strength:strength"
  "09 Hermit:the-hermit" "10 Wheel of Fortune:wheel-of-fortune" "11 Justice:justice"
  "12 Hanged Man:the-hanged-man" "13 Death:death" "14 Temperance:temperance"
  "15 Devil:the-devil" "16 Tower:the-tower" "17 Star:the-star" "18 Moon:the-moon"
  "19 Sun:the-sun" "20 Judgement:judgement" "21 World:the-world"
)
for entry in "${majors[@]}"; do
  fetch "RWS1909 - ${entry%%:*}.jpeg" "$DEST/major/${entry##*:}.jpg"
done

# ── Minor Arcana ───────────────────────────────────────────────────────────────
# Commons numbers each suit 01-14: Ace..Ten, then Page, Knight, Queen, King.
ranks=(ace two three four five six seven eight nine ten page knight queen king)
for suit in wands cups swords pentacles; do
  commons_suit="$(tr '[:lower:]' '[:upper:]' <<<"${suit:0:1}")${suit:1}"
  for i in "${!ranks[@]}"; do
    n=$(printf "%02d" $((i + 1)))
    fetch "RWS1909 - $commons_suit $n.jpeg" "$DEST/$suit/${ranks[$i]}-of-$suit.jpg"
  done
done

echo ""
echo "Done. $(find "$DEST" -name '*.jpg' | wc -l | tr -d ' ') images across $DEST/"
