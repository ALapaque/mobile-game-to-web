#!/usr/bin/env bash
# Lancé par GitHub Actions à chaque fusion dans main : crée la pré-release en cours, ou la déplace sur le dernier commit.
set -euo pipefail
sha=$(git rev-parse HEAD)
last=$(gh api "repos/$GITHUB_REPOSITORY/releases?per_page=100" --jq '[.[]|select((.prerelease or .draft)|not)|.tag_name|select(test("^v[0-9]+$"))|.[1:]|tonumber]|max // 0')
tag="v$((last + 1))"
# Les nouveautés partent de la dernière version publiée ou, avant la première, de ce qui est en ligne
if [ "$last" -gt 0 ]; then from="refs/tags/v$last.."; elif git rev-parse -q --verify origin/production >/dev/null; then from="origin/production.."; else from=""; fi
{
  echo "## Nouveautés"; echo
  git log --first-parent --format='- %s' "$from$sha"
} > /tmp/notes.md
git push --force origin "$sha:refs/tags/$tag"
# Sans --prerelease à la mise à jour : une version publiée entre-temps ne doit pas redevenir une pré-release
if gh release view "$tag" >/dev/null 2>&1; then gh release edit "$tag" --notes-file /tmp/notes.md
else gh release create "$tag" --verify-tag --prerelease --title "Version $((last + 1))" --notes-file /tmp/notes.md; fi
