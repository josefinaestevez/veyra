#!/usr/bin/env bash
# Downloads the 56 Minor Arcana card images from github.com/searge/tarot
# and saves them to public/images/cards/ using the app's naming convention.
#
# Usage: bash scripts/download-minor-arcana.sh

set -e

BASE="https://raw.githubusercontent.com/searge/tarot/master/assets/img/big"
DEST_WANDS="public/images/cards/wands"
DEST_CUPS="public/images/cards/cups"
DEST_SWORDS="public/images/cards/swords"
DEST_PENTS="public/images/cards/pentacles"

mkdir -p "$DEST_WANDS" "$DEST_CUPS" "$DEST_SWORDS" "$DEST_PENTS"

download() {
  local src="$1"
  local dest="$2"
  if [ -f "$dest" ]; then
    echo "  skip  $dest"
  else
    echo "  fetch $dest"
    curl -sL "$src" -o "$dest"
  fi
}

# ── Wands ──────────────────────────────────────────────────────────────────────
names_wands=(
  "ace-of-wands" "two-of-wands" "three-of-wands" "four-of-wands"
  "five-of-wands" "six-of-wands" "seven-of-wands" "eight-of-wands"
  "nine-of-wands" "ten-of-wands"
  "page-of-wands" "knight-of-wands" "queen-of-wands" "king-of-wands"
)
for i in "${!names_wands[@]}"; do
  n=$(printf "%02d" $((i + 1)))
  download "$BASE/wands${n}.jpg" "$DEST_WANDS/${names_wands[$i]}.png"
done

# ── Cups ───────────────────────────────────────────────────────────────────────
names_cups=(
  "ace-of-cups" "two-of-cups" "three-of-cups" "four-of-cups"
  "five-of-cups" "six-of-cups" "seven-of-cups" "eight-of-cups"
  "nine-of-cups" "ten-of-cups"
  "page-of-cups" "knight-of-cups" "queen-of-cups" "king-of-cups"
)
for i in "${!names_cups[@]}"; do
  n=$(printf "%02d" $((i + 1)))
  download "$BASE/cups${n}.jpg" "$DEST_CUPS/${names_cups[$i]}.png"
done

# ── Swords ─────────────────────────────────────────────────────────────────────
names_swords=(
  "ace-of-swords" "two-of-swords" "three-of-swords" "four-of-swords"
  "five-of-swords" "six-of-swords" "seven-of-swords" "eight-of-swords"
  "nine-of-swords" "ten-of-swords"
  "page-of-swords" "knight-of-swords" "queen-of-swords" "king-of-swords"
)
for i in "${!names_swords[@]}"; do
  n=$(printf "%02d" $((i + 1)))
  download "$BASE/swords${n}.jpg" "$DEST_SWORDS/${names_swords[$i]}.png"
done

# ── Pentacles ──────────────────────────────────────────────────────────────────
names_pents=(
  "ace-of-pentacles" "two-of-pentacles" "three-of-pentacles" "four-of-pentacles"
  "five-of-pentacles" "six-of-pentacles" "seven-of-pentacles" "eight-of-pentacles"
  "nine-of-pentacles" "ten-of-pentacles"
  "page-of-pentacles" "knight-of-pentacles" "queen-of-pentacles" "king-of-pentacles"
)
for i in "${!names_pents[@]}"; do
  n=$(printf "%02d" $((i + 1)))
  download "$BASE/pents${n}.jpg" "$DEST_PENTS/${names_pents[$i]}.png"
done

echo ""
echo "Done. $(find public/images/cards -name '*.png' | wc -l | tr -d ' ') images across public/images/cards/"
