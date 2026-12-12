#!/bin/sh
set -eu

source_dir=$1
version=$2
shift 2
case "$version" in
  ""|*[!0-9A-Za-z._-]*) echo "Invalid Freehand version." >&2; exit 2 ;;
esac

cache="${XDG_CACHE_HOME:-$HOME/.cache}/freehand-desktop/$version"
if [ ! -x "$cache/freehand" ]; then
  parent=$(dirname "$cache")
  mkdir -p "$parent"
  staging=$(mktemp -d "$parent/.${version}.XXXXXX")
  trap 'rm -rf "$staging"' EXIT HUP INT TERM
  cp -R "$source_dir/." "$staging/"
  chmod -R u+rwX,go-rwx "$staging"
  rm -rf "$cache"
  mv "$staging" "$cache"
  trap - EXIT HUP INT TERM
fi

exec "$cache/freehand" "$@"
