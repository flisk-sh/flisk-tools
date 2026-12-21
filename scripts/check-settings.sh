#!/usr/bin/env bash
# Fails when the repo's "Automatically delete head branches" setting is off (issue #35).
# Usage: scripts/check-settings.sh [owner/repo]   (defaults to the repo of the current checkout)
set -euo pipefail

repo="${1:-$(gh repo view --json nameWithOwner --jq .nameWithOwner)}"
echo "Checking repository settings for ${repo}..."

if ! status="$(gh api "repos/${repo}" --jq .delete_branch_on_merge)"; then
  echo "❌ Error: could not read the settings of ${repo} (is gh signed in?)." >&2
  exit 2
fi

if [[ "$status" != "true" ]]; then
  echo "❌ Error: 'Automatically delete head branches' is turned OFF for ${repo}." >&2
  echo "Turn it on: gh repo edit ${repo} --delete-branch-on-merge" >&2
  exit 1
fi

echo "✅ 'Automatically delete head branches' is turned ON for ${repo}."
