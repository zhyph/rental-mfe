#!/usr/bin/env bash
# Publish one app's build into its own folder of the gh-pages branch.
# Usage: deploy-pages.sh <build dir> <folder on gh-pages, "." for the site root>
#
# Apps deploy independently and may run at the same time. Each app writes only
# its own folder, so when another deploy pushed first, a rebase applies cleanly
# and the push is retried.
set -euo pipefail

src=$(realpath "$1")
dest=$2
repo="https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
work=$(mktemp -d)

# ponytail: assumes gh-pages already exists (created by the first deploy).
git clone --quiet --depth 1 --branch gh-pages "$repo" "$work"

if [ "$dest" = "." ]; then
  # Site root holds the other apps' folders: overwrite, never delete.
  # ponytail: old hashed shell assets accumulate; prune if the branch grows.
  cp -a "$src/." "$work/"
else
  mkdir -p "$work/$dest"
  rsync -a --delete "$src/" "$work/$dest/"
fi
# Module Federation emits files starting with "__", which Jekyll would hide.
touch "$work/.nojekyll"

cd "$work"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A
if git diff --cached --quiet; then
  echo "No changes to deploy"
  exit 0
fi
git commit --quiet -m "deploy ${dest}: ${GITHUB_SHA}"

for attempt in 1 2 3 4 5; do
  if git push --quiet origin gh-pages; then
    exit 0
  fi
  echo "Push rejected (attempt ${attempt}), rebasing on the latest gh-pages"
  git pull --quiet --rebase --depth 50 origin gh-pages
done
echo "Could not push after 5 attempts" >&2
exit 1
