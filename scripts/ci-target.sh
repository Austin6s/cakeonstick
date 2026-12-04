#!/usr/bin/env bash
# Decides, from the git ref a CI run is for, what to build and whether to publish it.
#
#   a version tag (v1.2.0)  ->  production build, published to the live site
#   the dev branch          ->  dev build, published to the dev address (/dev/)
#   the main branch         ->  production build, checked but not published
#   anything else (a PR)    ->  dev build, checked but not published
#
# Production goes live only from a version tag, and the tag has to be a real release:
# named after the version in package.json, on a commit that is on main, with an entry in
# CHANGELOG.md. If not, the run stops here, before anything is built.
#
# Reads GITHUB_REF, SITE and BASE. Writes the build settings to the file $GITHUB_ENV and
# the job's outputs to the file $GITHUB_OUTPUT (GitHub Actions provides both). It needs
# the full git history (the workflow checks out with fetch-depth: 0) to see main.
set -euo pipefail
: "${GITHUB_REF:?}" "${SITE:?}" "${BASE:?}" "${GITHUB_ENV:?}" "${GITHUB_OUTPUT:?}"

version="$(node -p "require('./package.json').version")"
sha="$(git rev-parse HEAD)" # not GITHUB_SHA: for a tag that can be the tag's own id

deploy=false
case "$GITHUB_REF" in
  refs/tags/v*)
    tag="${GITHUB_REF#refs/tags/}"
    refuse() { echo "::error::Release $tag refused: $1" >&2; exit 1; }
    [ "$tag" = "v$version" ] || refuse "package.json says version $version, so its tag is v$version"
    git merge-base --is-ancestor "$sha" origin/main 2>/dev/null || refuse "its commit is not on main"
    grep -q "^## $version\b" CHANGELOG.md || refuse "CHANGELOG.md has no \"## $version\" entry"
    target=production
    deploy=true
    ;;
  refs/heads/dev)
    target=dev
    deploy=true
    ;;
  refs/heads/main) target=production ;;
  *) target=dev ;;
esac

if [ "$target" = production ]; then base="$BASE"; else base="${BASE}dev/"; fi
{
  echo "DEPLOY_ENV=$target"
  echo "BASE_PATH=$base"
  echo "SITE_URL=$SITE"
  echo "BUILD_SHA=$sha"
} >> "$GITHUB_ENV"

# The site's own domain, for the CNAME file. None when it is served from github.io.
host="${SITE#*://}"
host="${host%%/*}"
case "$host" in *.github.io) domain="" ;; *) domain="$host" ;; esac
{
  echo "target=$target"
  echo "deploy=$deploy"
  echo "url=${SITE%/}$base"
  echo "domain=$domain"
  echo "sha=$sha"
} >> "$GITHUB_OUTPUT"

echo "v$version ($sha): a $target build; publish: $deploy"
