#!/usr/bin/env bash
# Checks a PR's changes to supabase/migrations against its base branch:
# - migrations already on the base branch are never edited, renamed or deleted
#   (the hosted database has run them; `db push` would skip the change);
# - new migrations are dated after every migration on the base branch, since
#   `db push` refuses to insert one before the last applied version.
# Usage: scripts/check-migrations.sh <base-ref>
set -euo pipefail

base="${1:?usage: $0 <base-ref>}"
dir="supabase/migrations"
status=0

latest_base=$(git ls-tree --name-only "$base" "$dir/" | sed 's|.*/||' | sort | tail -n 1)

while IFS=$'\t' read -r change path _; do
  [ -z "$change" ] && continue
  name=$(basename "$path")
  case "$change" in
    A)
      if [ -n "$latest_base" ] && [[ "$name" < "$latest_base" || "$name" == "$latest_base" ]]; then
        echo "::error file=$path::$name is dated before $latest_base, the latest migration on $base. Rename it with a newer timestamp."
        status=1
      fi
      ;;
    *)
      echo "::error file=$path::$name is already on $base and may have run in production. Add a new migration instead of changing it ($change)."
      status=1
      ;;
  esac
done < <(git diff --name-status --no-renames "$base"...HEAD -- "$dir")

exit "$status"
