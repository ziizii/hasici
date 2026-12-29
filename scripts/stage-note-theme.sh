#!/usr/bin/env bash
# Copy only the standalone header and its optional license into the Hosting build.
set -euo pipefail
src="${1:?Missing theme checkout}/static/note-theme"
dest=static/note-theme
[[ -d "$src" && ! -L "$src" && ! -L "$1/static" ]] || { echo "Invalid theme directory" >&2; exit 1; }
mkdir -p "$dest"
for file in index.html meshoptimizer-license.md; do
  if [[ "$file" != index.html && ! -e "$src/$file" && ! -L "$src/$file" ]]; then continue; fi
  if [[ ! -f "$src/$file" || -L "$src/$file" || ! -s "$src/$file" ]]; then
    echo "Missing, empty or unsafe note theme file: $file" >&2
    exit 1
  fi
  install -m 644 "$src/$file" "$dest/$file"
done
