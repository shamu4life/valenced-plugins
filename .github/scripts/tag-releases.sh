#!/usr/bin/env bash
# Writes a <plugin>@<version> tag and a GitHub Release per planned version, with notes from the plugin's CHANGELOG.md.

set -euo pipefail

jq -r '.[] | [.tag, .name, .id, .version] | @tsv' "$PLAN" |
    while IFS=$'\t' read -r tag name id version; do
        if ! git rev-parse -q --verify "refs/tags/${tag}" > /dev/null; then
            git tag "$tag"
            git push origin "$tag"
        fi

        if gh release view "$tag" > /dev/null 2>&1; then
            echo "= ${tag}"
        else
            notes=$(awk -v v="$version" '/^## \[/ { on = index($0, "[" v "]") } /^\[/ { on = 0 } on && !/^## /' "plugins/${name}/CHANGELOG.md")
            gh release create "$tag" "build/dist/${id}@${version}.zip" \
                --title "$tag" \
                --notes "$notes"
            echo "+ ${tag}"
        fi
    done
