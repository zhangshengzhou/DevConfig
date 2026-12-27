#!/usr/bin/env bash
set -euo pipefail
repo=$(cd "$(dirname "$0")/.." && pwd -P)
dest=${1:-${CODEX_HOME:-$HOME/.codex}/skills/personal}
mkdir -p -- "$dest"
status=0
while IFS= read -r name; do
    [[ $name =~ ^[a-z0-9-]+$ && -f "$repo/$name/SKILL.md" ]] || exit 2
    dst="$dest/$name"
    if [[ -L $dst && $dst -ef "$repo/$name" ]]; then continue; fi
    if [[ -e $dst || -L $dst ]]; then
        echo "Skipped existing path $dst" >&2
        status=1
        continue
    fi
    ln -sT -- "$repo/$name" "$dst"
    echo "Linked $dst"
done < "$repo/scripts/skills.txt"
exit "$status"
