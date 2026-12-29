#!/usr/bin/env bash
# One-time bootstrap from an existing, ignored static/note-theme folder.
# No personal access token or artwork is committed to the application.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
app=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
theme="${app}-theme"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
root=$PWD
(cd "$tmp" && bash "$root/scripts/stage-note-theme.sh" "$root")

# Check the remote before sending files. Never overwrite an existing branch.
if ! gh repo view "$theme" --json isPrivate >/dev/null 2>&1; then
  gh repo create "$theme" --private
fi
if [[ "$(gh repo view "$theme" --json isPrivate --jq .isPrivate)" != true ]]; then
  echo "Refusing to upload to a non-private repository." >&2
  exit 1
fi

git -C "$tmp" init -q -b main
git -C "$tmp" remote add origin "https://github.com/$theme.git"
remote_git() {
  git -C "$tmp" -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"
}
if [[ -z "$(remote_git ls-remote --heads origin)" ]]; then
  git -C "$tmp" add -- static/note-theme
  git -C "$tmp" commit -q -m 'Add standalone note header'
  remote_git push origin main
else
  remote_git fetch -q --depth=1 origin main
  # Permit a retry after an interrupted setup only for identical files.
  git -C "$tmp" add -- static/note-theme
  if ! git -C "$tmp" diff --cached --quiet FETCH_HEAD -- static/note-theme; then
    echo "The existing theme differs. Review $theme before continuing." >&2
    exit 1
  fi
fi

# The default deploy key permission is read-only. Secrets go via stdin.
ssh-keygen -q -t ed25519 -N '' -C "$app note header" -f "$tmp/key"
gh repo deploy-key add "$tmp/key.pub" --repo "$theme" --title "$app note header $(date -u +%FT%TZ)"
gh secret set NOTE_THEME_DEPLOY_KEY --repo "$app" < "$tmp/key"
gh variable set NOTE_THEME_REPOSITORY --repo "$app" --body "$theme"
echo "The next production deploy of $app will fetch the header from $theme."
