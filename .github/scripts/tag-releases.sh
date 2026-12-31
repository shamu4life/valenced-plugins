#!/usr/bin/env bash
# Writes a vX.Y.Z tag and a GitHub Release, with notes from CHANGELOG.md, for the planned version.

set -euo pipefail

jq -r '.[] | ["v" + .version, .id, .version] | @tsv' "$PLAN" |
    while IFS=$'\t' read -r tag id version; do
        if ! git rev-parse -q --verify "refs/tags/${tag}" > /dev/null; then
            git tag "$tag"
            git push origin "$tag"
        fi

        if gh release view "$tag" > /dev/null 2>&1; then
            echo "= ${tag}"
        else
            notes=$(awk -v v="$version" '/^## \[/ { on = index($0, "[" v "]") } /^\[/ { on = 0 } on && !/^## /' CHANGELOG.md)
            gh release create "$tag" "build/dist/${id}@${version}.zip" \
                --title "$tag" \
                --notes "$notes"
            echo "+ ${tag}"
        fi
    done
